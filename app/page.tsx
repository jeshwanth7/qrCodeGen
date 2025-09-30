import { QRCodeGenerator } from "@/components/qr-code-generator"

export default function Home() {
  return (
    <main className="relative z-10 min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="mb-12 text-center">
            <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl text-balance">
              QR Code Generator
            </h1>
            <p className="text-lg text-muted-foreground md:text-xl text-pretty">
              Create custom QR codes instantly. Enter any text or URL to generate a scannable QR code.
            </p>
          </div>

          <QRCodeGenerator />
        </div>
      </div>
    </main>
  )
}
