import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BookmarkCheck, ChevronDown, Clock, Trash2 } from "lucide-react";
import { useOrderTemplates, useDeleteTemplate, OrderTemplate } from "@/hooks/useOrderTemplates";

interface TemplateSelectorProps {
  onSelect: (template: OrderTemplate) => void;
}

const TemplateSelector = ({ onSelect }: TemplateSelectorProps) => {
  const { data: templates = [], isLoading } = useOrderTemplates();
  const deleteTemplate = useDeleteTemplate();

  if (isLoading || templates.length === 0) {
    return null;
  }

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await deleteTemplate.mutateAsync(id);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <BookmarkCheck className="w-4 h-4" />
          My Templates
          <ChevronDown className="w-3 h-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Saved Drip-Feed Templates
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {templates.map((template) => (
          <DropdownMenuItem
            key={template.id}
            className="flex items-start justify-between cursor-pointer p-3"
            onClick={() => onSelect(template)}
          >
            <div className="flex-1 space-y-1">
              <div className="font-medium">{template.name}</div>
              <div className="text-xs text-muted-foreground flex items-center gap-2">
                <span>
                  {template.drip_runs} runs • {template.drip_interval}{" "}
                  {template.drip_interval_unit}
                </span>
                {template.quantity && (
                  <Badge variant="secondary" className="text-xs">
                    {template.quantity.toLocaleString()} qty
                  </Badge>
                )}
              </div>
              {template.services && (
                <div className="text-xs text-muted-foreground">
                  {template.services.name}
                </div>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground hover:text-destructive"
              onClick={(e) => handleDelete(e, template.id)}
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default TemplateSelector;
