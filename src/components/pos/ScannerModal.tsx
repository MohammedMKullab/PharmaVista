
import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { QrCode } from "lucide-react";

interface ScannerModalProps {
  scannerOpen: boolean;
  setScannerOpen: (open: boolean) => void;
  handleScanResult: (scannedData: string) => void;
}

const ScannerModal: React.FC<ScannerModalProps> = ({
  scannerOpen,
  setScannerOpen,
  handleScanResult,
}) => {
  if (!scannerOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-96 max-w-[90vw]">
        <CardHeader>
          <CardTitle>Product Scanner</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <QrCode className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="text-sm text-muted-foreground">
                Point camera at barcode or QR code
              </p>
            </div>
            <Input
              placeholder="Or enter product ID/name manually"
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  handleScanResult(e.currentTarget.value);
                }
              }}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button
            variant="outline"
            onClick={() => setScannerOpen(false)}
            className="w-full"
          >
            Cancel
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default ScannerModal;
