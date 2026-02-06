import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ICON_CATEGORIES = {
  general: {
    label: "📧 General",
    icons: ["📧", "📢", "📣", "💬", "📝", "📌", "📋", "✉️", "📮", "📩"],
  },
  celebrate: {
    label: "🎉 Celebrate",
    icons: ["🎉", "🎊", "🎁", "🎈", "✨", "🌟", "💫", "🎯", "🎀", "🪅"],
  },
  business: {
    label: "💰 Business",
    icons: ["💰", "💵", "💎", "📈", "📊", "🏆", "👑", "💳", "🏦", "💼"],
  },
  tech: {
    label: "🚀 Tech",
    icons: ["🚀", "⚡", "🔧", "⚙️", "💻", "🔌", "📱", "🌐", "🖥️", "📡"],
  },
  marketing: {
    label: "🔥 Marketing",
    icons: ["🔥", "💥", "⭐", "❤️", "👍", "👏", "🙌", "💪", "🎵", "🎬"],
  },
  alerts: {
    label: "⚠️ Alerts",
    icons: ["⚠️", "🚨", "ℹ️", "✅", "❌", "🆕", "🔔", "🔐", "🔒", "🛡️"],
  },
};

interface IconPickerProps {
  value: string;
  onChange: (icon: string) => void;
}

const IconPicker = ({ value, onChange }: IconPickerProps) => {
  const [activeTab, setActiveTab] = useState("general");
  const [customInput, setCustomInput] = useState("");

  const handleApplyCustom = () => {
    if (customInput.trim()) {
      onChange(customInput.trim());
      setCustomInput("");
    }
  };

  return (
    <div className="border rounded-xl p-3 bg-muted/30">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full flex-wrap h-auto gap-1 bg-transparent p-0 mb-3">
          {Object.entries(ICON_CATEGORIES).map(([key, { label }]) => (
            <TabsTrigger
              key={key}
              value={key}
              className="text-xs px-2 py-1 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              {label}
            </TabsTrigger>
          ))}
          <TabsTrigger
            value="custom"
            className="text-xs px-2 py-1 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            ✏️ Custom
          </TabsTrigger>
        </TabsList>

        {Object.entries(ICON_CATEGORIES).map(([key, { icons }]) => (
          <TabsContent key={key} value={key} className="mt-0">
            <div className="grid grid-cols-5 gap-2">
              {icons.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => onChange(icon)}
                  className={cn(
                    "text-2xl p-2 rounded-lg hover:bg-primary/10 transition-colors",
                    value === icon && "bg-primary/20 ring-2 ring-primary"
                  )}
                >
                  {icon}
                </button>
              ))}
            </div>
          </TabsContent>
        ))}

        {/* Custom Tab Content */}
        <TabsContent value="custom" className="mt-0 space-y-4">
          <div className="space-y-3">
            <div className="flex gap-2">
              <Input
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Type or paste emoji... 🎨"
                className="text-xl"
              />
              <Button 
                type="button"
                onClick={handleApplyCustom}
                disabled={!customInput.trim()}
                size="sm"
              >
                Apply
              </Button>
            </div>

            {/* Live Preview */}
            {customInput && (
              <div className="flex items-center gap-2 p-3 bg-background rounded-lg border">
                <span className="text-sm text-muted-foreground">Preview:</span>
                <span className="text-3xl">{customInput}</span>
              </div>
            )}

            {/* Keyboard Hint */}
            <div className="flex items-start gap-2 p-3 bg-primary/5 rounded-lg border border-primary/20">
              <span className="text-lg">💡</span>
              <div className="text-xs text-muted-foreground">
                <p className="font-medium text-foreground mb-1">Emoji Keyboard Shortcut:</p>
                <p>Windows: <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono">Win + .</kbd></p>
                <p>Mac: <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono">Ctrl + Cmd + Space</kbd></p>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <div className="mt-3 pt-3 border-t flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Selected:</span>
        <span className="text-2xl">{value}</span>
      </div>
    </div>
  );
};

export default IconPicker;
