import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
      </Tabs>

      <div className="mt-3 pt-3 border-t flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Selected:</span>
        <span className="text-2xl">{value}</span>
      </div>
    </div>
  );
};

export default IconPicker;
