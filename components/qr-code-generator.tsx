"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Download, Link2, Type, Upload, X } from "lucide-react"
import QRCode from "qrcode"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function QRCodeGenerator() {
  const [text, setText] = useState("")
  const [qrCodeUrl, setQrCodeUrl] = useState("")
  const [size, setSize] = useState(300)
  const [logoImage, setLogoImage] = useState<string | null>(null)
  const [logoSize, setLogoSize] = useState(60)
  const [customText, setCustomText] = useState("")
  const [textPosition, setTextPosition] = useState<"top" | "bottom">("bottom")
  const [textColor, setTextColor] = useState("#000000")
  const [textSize, setTextSize] = useState(16)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (text) {
      generateQRCode(text)
    } else {
      setQrCodeUrl("")
    }
  }, [text, size, logoImage, logoSize, customText, textPosition, textColor, textSize])

  const generateQRCode = async (value: string) => {
    try {
      const canvas = canvasRef.current
      if (!canvas) return

      const textHeight = customText ? textSize + 20 : 0
      const totalHeight = size + textHeight

      canvas.width = size
      canvas.height = totalHeight

      const ctx = canvas.getContext("2d")
      if (!ctx) return

      ctx.fillStyle = "#FFFFFF"
      ctx.fillRect(0, 0, size, totalHeight)

      const tempCanvas = document.createElement("canvas")
      await QRCode.toCanvas(tempCanvas, value, {
        width: size,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      })

      const qrY = textPosition === "top" ? textHeight : 0
      ctx.drawImage(tempCanvas, 0, qrY)

      if (logoImage) {
        const img = new Image()
        img.crossOrigin = "anonymous"
        img.onload = () => {
          const logoSizePixels = logoSize
          const x = (size - logoSizePixels) / 2
          const y = qrY + (size - logoSizePixels) / 2

          ctx.fillStyle = "#FFFFFF"
          ctx.fillRect(x - 5, y - 5, logoSizePixels + 10, logoSizePixels + 10)

          ctx.drawImage(img, x, y, logoSizePixels, logoSizePixels)

          if (customText) {
            drawCustomText(ctx, totalHeight, qrY)
          }

          setQrCodeUrl(canvas.toDataURL())
        }
        img.src = logoImage
      } else {
        if (customText) {
          drawCustomText(ctx, totalHeight, qrY)
        }
        setQrCodeUrl(canvas.toDataURL())
      }
    } catch (err) {
      console.error("[v0] Error generating QR code:", err)
    }
  }

  const drawCustomText = (ctx: CanvasRenderingContext2D, totalHeight: number, qrY: number) => {
    ctx.fillStyle = textColor
    ctx.font = `bold ${textSize}px Arial`
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"

    const textY = textPosition === "top" ? textSize + 10 : totalHeight - textSize / 2 - 10
    ctx.fillText(customText, size / 2, textY)
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setLogoImage(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeLogo = () => {
    setLogoImage(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const downloadQRCode = () => {
    if (!qrCodeUrl) return

    const link = document.createElement("a")
    link.href = qrCodeUrl
    link.download = "qrcode.png"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-card-foreground">Input</CardTitle>
          <CardDescription>Enter text or URL to encode</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="text" className="text-card-foreground">
              Text or URL
            </Label>
            <div className="relative">
              <Type className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="text"
                placeholder="https://example.com or any text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="pl-10 bg-background text-foreground"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="size" className="text-card-foreground">
              Size: {size}px
            </Label>
            <input
              id="size"
              type="range"
              min="200"
              max="600"
              step="50"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>200px</span>
              <span>600px</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="logo" className="text-card-foreground">
              Custom Logo (Optional)
            </Label>
            <div className="space-y-3">
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Logo
                </Button>
                {logoImage && (
                  <Button type="button" variant="outline" size="icon" onClick={removeLogo}>
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              {logoImage && (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-3">
                    <img
                      src={logoImage || "/placeholder.svg"}
                      alt="Logo preview"
                      className="h-12 w-12 rounded object-cover"
                    />
                    <span className="text-sm text-muted-foreground">Logo uploaded</span>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="logoSize" className="text-sm text-card-foreground">
                      Logo Size: {logoSize}px
                    </Label>
                    <input
                      id="logoSize"
                      type="range"
                      min="40"
                      max="120"
                      step="10"
                      value={logoSize}
                      onChange={(e) => setLogoSize(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="customText" className="text-card-foreground">
              Custom Text (Optional)
            </Label>
            <Input
              id="customText"
              placeholder="Add text below or above QR code"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              className="bg-background text-foreground"
            />
            {customText && (
              <div className="space-y-3 pt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="textPosition" className="text-sm text-card-foreground">
                      Position
                    </Label>
                    <Select value={textPosition} onValueChange={(value: "top" | "bottom") => setTextPosition(value)}>
                      <SelectTrigger id="textPosition" className="bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="top">Top</SelectItem>
                        <SelectItem value="bottom">Bottom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="textColor" className="text-sm text-card-foreground">
                      Color
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="textColor"
                        type="color"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        className="h-10 w-full cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="textSize" className="text-sm text-card-foreground">
                    Text Size: {textSize}px
                  </Label>
                  <input
                    id="textSize"
                    type="range"
                    min="12"
                    max="32"
                    step="2"
                    value={textSize}
                    onChange={(e) => setTextSize(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="rounded-lg border border-border bg-muted/50 p-4">
            <div className="flex items-start gap-3">
              <Link2 className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-card-foreground">Quick Tips</p>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li>• URLs should include https://</li>
                  <li>• Keep text concise for better scanning</li>
                  <li>• Test your QR code before sharing</li>
                  <li>• Logo should be simple for best results</li>
                  <li>• Custom text appears outside the QR code</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-card-foreground">Preview</CardTitle>
          <CardDescription>Your generated QR code</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 p-8 min-h-[300px]">
              {qrCodeUrl ? (
                <img src={qrCodeUrl || "/placeholder.svg"} alt="Generated QR Code" className="max-w-full h-auto" />
              ) : (
                <div className="text-center space-y-2">
                  <div className="mx-auto h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                    <Type className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">Enter text above to generate QR code</p>
                </div>
              )}
            </div>

            <Button
              onClick={downloadQRCode}
              disabled={!qrCodeUrl}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              size="lg"
            >
              <Download className="mr-2 h-4 w-4" />
              Download QR Code
            </Button>
          </div>
        </CardContent>
      </Card>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}
