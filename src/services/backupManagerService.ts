
import { supabase } from "@/integrations/supabase/client";
import { db } from "@/db/db";

export interface BackupData {
    timestamp: string
    data: Record<string, any[]>
    metadata: {
        version: string
        exportedBy: string
        pharmacyId: string
    }
}

// Helper function to log backup operations
async function logBackupOperation(
    supabase: any,
    pharmacyId: string,
    userId: string,
    operationType: string,
    filename?: string,
    fileSize?: number,
    status: string = 'success',
    errorMessage?: string,
    metadata?: any
) {
    try {
        await supabase
            .from('backup_logs')
            .insert({
                pharmacy_id: pharmacyId,
                user_id: userId,
                operation_type: operationType,
                filename,
                file_size: fileSize,
                status,
                error_message: errorMessage,
                metadata
            })
    } catch (error) {
        console.error('Failed to log backup operation:', error)
    }
}

// Helper function to generate backup data from external source
export async function generateBackupData(pharmacyId: string, exportedBy: string) {
    // Fetch all data from IndexedDB using Dexie
    const [
        products,
        customers,
        suppliers,
        categories,
        pharmaceuticalForms,
        effectiveMaterials,
        purchases,
        expenses,
        users,
        cashierShifts,
        sales,
        payments
    ] = await Promise.all([
        db.products.toArray(),
        db.customers.toArray(),
        db.suppliers.toArray(),
        db.categories.toArray(),
        db.pharmaceuticalForms.toArray(),
        db.effectiveMaterials.toArray(),
        db.purchases.toArray(),
        db.expenses.toArray(),
        db.users.toArray(),
        db.cashierShifts.toArray(),
        db.sales.toArray(),
        db.payments.toArray()
    ]);

    return {
        timestamp: new Date().toISOString(),
        data: {
            products,
            customers,
            suppliers,
            categories,
            pharmaceuticalForms,
            effectiveMaterials,
            purchases,
            expenses,
            users,
            cashierShifts,
            sales,
            payments
        },
        metadata: {
            version: '2.0',
            exportedBy,
            pharmacyId
        }
    };
}

// Functional API for backup manager
export async function uploadBackup({
    pharmacyId,
    userId,
    backupData,
    filename
}: {
    accessToken: string | null,
    env: Record<string, string>,
    pharmacyId: string,
    userId: string,
    backupData: BackupData,
    filename: string
}) {
    //   const supabase = getServiceClient({ accessToken, env })
    if (!backupData || !filename) {
        await logBackupOperation(
            supabase, pharmacyId, userId, 'upload',
            filename, 0, 'failed', 'Missing backup data or filename'
        )
        throw new Error('Missing backup data or filename')
    }

    // Check for existing backup with same checksum
    const dataString = JSON.stringify(backupData)
    const checksum = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(dataString))
    const checksumHex = Array.from(new Uint8Array(checksum))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('')

    const { data: existingBackup } = await supabase
        .from('backup_metadata')
        .select('id, filename')
        .eq('pharmacy_id', pharmacyId)
        .eq('checksum', checksumHex)
        .maybeSingle()


    if (existingBackup) {
        await logBackupOperation(
            supabase, pharmacyId, userId, 'upload',
            filename, dataString.length, 'duplicate', null, { duplicateOf: existingBackup.filename }
        )
        return { message: 'Backup already exists', filename: existingBackup.filename, isDuplicate: true }
    }


    // Upload file to storage
    const filePath = `${pharmacyId}/${filename}`
    const { error: bucketError } = await supabase.storage.getBucket('backups')
    if (bucketError) {
        const { error } = await supabase.storage.createBucket('backups')
        // alert(JSON.stringify(error))
        if (error) {
            await logBackupOperation(
                supabase, pharmacyId, userId, 'upload',
                filename, dataString.length, 'failed', 'Backups bucket does not exist or access denied. Please contact your administrator.'
            )
            throw new Error('Backups bucket does not exist or access denied. Please contact your administrator.')
        }
    }
    const { error: uploadError } = await supabase.storage
        .from('backups')
        .upload(filePath, new TextEncoder().encode(dataString), {
            contentType: 'application/json',
            upsert: false
        })
    // alert(JSON.stringify(uploadError))
    if (uploadError) {
        await logBackupOperation(
            supabase, pharmacyId, userId, 'upload',
            filename, dataString.length, 'failed', uploadError.message
        )
        throw new Error('Failed to upload backup')
    }

    // Save metadata
    const { error: metadataError } = await supabase
        .from('backup_metadata')
        .insert({
            filename,
            file_path: filePath,
            pharmacy_id: pharmacyId,
            uploaded_by: userId,
            file_size: dataString.length,
            checksum: checksumHex
        })

    if (metadataError) {
        await supabase.storage.from('backups').remove([filePath])
        await logBackupOperation(
            supabase, pharmacyId, userId, 'upload',
            filename, dataString.length, 'failed', metadataError.message
        )
        throw new Error('Failed to save metadata')
    }

    await logBackupOperation(
        supabase, pharmacyId, userId, 'upload',
        filename, dataString.length, 'success'
    )

    return { message: 'Backup uploaded successfully', filename, filePath }
}

// List cloud backups for a pharmacy
export async function listCloudBackups(pharmacyId: string): Promise<any[]> {
    const { data, error } = await supabase
        .from('backup_metadata')
        .select('id, filename, file_path, pharmacy_id, uploaded_by, file_size, checksum, created_at')
        .eq('pharmacy_id', pharmacyId)
        .order('created_at', { ascending: false })
    if (error) throw error
    return data ?? []
}

// Get latest backup schedule for a pharmacy
export async function getBackupSchedule(pharmacyId: string): Promise<any | null> {
    const { data, error } = await (supabase as any)
        .from('backup_schedules')
        .select('*')
        .eq('pharmacy_id', pharmacyId)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle()
    if (error) throw error
    return data ?? null
}

// Create or update backup schedule for the current user
export async function upsertBackupSchedule({
    pharmacyId,
    userId,
    is_enabled,
    interval_type,
    interval_days,
}: {
    pharmacyId: string,
    userId: string,
    is_enabled: boolean,
    interval_type: 'daily' | 'weekly' | 'monthly',
    interval_days: number,
}): Promise<any> {
    // Check if an entry exists for this (pharmacy, user)
    const { data: existing, error: selErr } = await (supabase as any)
        .from('backup_schedules')
        .select('id')
        .eq('pharmacy_id', pharmacyId)
        .eq('user_id', userId)
        .maybeSingle()
    if (selErr) throw selErr

    const { data: nextCalc } = await (supabase as any).rpc('calculate_next_backup_time', {
        interval_type: interval_type as any,
        interval_days,
        last_backup: null,
    })

    if (existing?.id) {
        const { data, error } = await (supabase as any)
            .from('backup_schedules')
            .update({
                is_enabled,
                interval_type,
                interval_days,
                next_backup_at: nextCalc ?? null,
            })
            .eq('id', existing.id)
            .select('*')
            .maybeSingle()
        if (error) throw error
        return data
    } else {
        const { data, error } = await (supabase as any)
            .from('backup_schedules')
            .insert({
                pharmacy_id: pharmacyId,
                user_id: userId,
                is_enabled,
                interval_type,
                interval_days,
                next_backup_at: nextCalc ?? null,
            })
            .select('*')
            .maybeSingle()
        if (error) throw error
        return data
    }
}

// List backup logs for a pharmacy
export async function listBackupLogs(pharmacyId: string, limit = 20): Promise<any[]> {
    const safeLimit = Math.max(1, Math.min(100, limit))
    const { data, error } = await supabase
        .from('backup_logs')
        .select('*')
        .eq('pharmacy_id', pharmacyId)
        .order('created_at', { ascending: false })
        .limit(safeLimit)
    if (error) throw error
    return data ?? []
}

// Download a cloud backup file by filename
export async function downloadCloudBackup({ filename, pharmacyId, userId }: { filename: string, pharmacyId: string, userId: string }): Promise<{ data: any }> {
    if (!filename) throw new Error('filename is required')

    const { data: meta, error: metaErr } = await supabase
        .from('backup_metadata')
        .select('file_path, filename')
        .eq('pharmacy_id', pharmacyId)
        .eq('filename', filename)
        .maybeSingle()
    if (metaErr || !meta?.file_path) throw new Error('Backup not found')

    const { data: file, error: dlErr } = await supabase.storage
        .from('backups')
        .download(meta.file_path)
    if (dlErr || !file) throw new Error('Failed to download backup')

    const text = await file.text()
    let parsed: any
    try {
        parsed = JSON.parse(text)
    } catch {
        await logBackupOperation(supabase, pharmacyId, userId, 'download', filename, text.length, 'failed', 'Invalid JSON backup file')
        throw new Error('Invalid backup file')
    }

    await logBackupOperation(supabase, pharmacyId, userId, 'download', filename, text.length, 'success')

    // Keep the same shape as Edge Function response
    return { data: parsed }
}

// Delete a cloud backup
export async function deleteCloudBackupFile({ filename, pharmacyId, userId }: { filename: string, pharmacyId: string, userId: string }): Promise<{ ok: boolean }> {
    if (!filename) throw new Error('filename is required')

    const { data: meta, error: metaErr } = await supabase
        .from('backup_metadata')
        .select('id, file_path')
        .eq('pharmacy_id', pharmacyId)
        .eq('filename', filename)
        .maybeSingle()
    if (metaErr || !meta) throw new Error('Backup not found')

    const { error: remErr } = await supabase.storage
        .from('backups')
        .remove([meta.file_path])
    if (remErr) throw remErr

    const { error: delMetaErr } = await supabase
        .from('backup_metadata')
        .delete()
        .eq('id', meta.id)
    if (delMetaErr) throw delMetaErr

    await logBackupOperation(supabase, pharmacyId, userId, 'delete', filename, undefined, 'success')
    return { ok: true }
}
