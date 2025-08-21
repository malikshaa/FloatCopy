"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { FloatingButton } from "@/components/floating-button";
import { ClipboardCopy } from "lucide-react";

export default function Home() {
  const [showButton, setShowButton] = useState(true);
  const [text, setText] = useState(
    "Welcome to FloatCopy! Type something here and use the floating button to copy it. Then, click it again to paste from your clipboard."
  );

  return (
    <>
      <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
        <div className="absolute top-0 left-0 p-4 md:p-6 font-headline text-2xl font-bold text-primary flex items-center gap-2">
          <ClipboardCopy className="w-8 h-8 text-accent"/> FloatCopy
        </div>
        <Card className="w-full max-w-2xl shadow-2xl backdrop-blur-sm bg-card/80">
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Control Panel</CardTitle>
            <CardDescription>
              Manage your floating copy-paste button and scratchpad.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label htmlFor="floating-button-switch" className="text-base font-semibold">
                  Show Floating Button
                </Label>
                <p className="text-sm text-muted-foreground">
                  Toggle the copy/paste button overlay.
                </p>
              </div>
              <Switch
                id="floating-button-switch"
                checked={showButton}
                onCheckedChange={setShowButton}
                aria-label="Toggle floating button"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="scratchpad" className="text-base font-semibold">
                Scratchpad
              </Label>
              <Textarea
                id="scratchpad"
                placeholder="Type or paste your text here..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-[200px] text-base"
              />
            </div>
          </CardContent>
        </Card>
      </main>
      {showButton && <FloatingButton text={text} setText={setText} />}
    </>
  );
}
