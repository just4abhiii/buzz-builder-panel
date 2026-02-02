import { useState } from "react";
import { Plus, Timer, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import SpeedTemplateCard from "./SpeedTemplateCard";
import CreateSpeedTemplateDialog from "./CreateSpeedTemplateDialog";
import {
  useUserSpeedTemplates,
  useCreateUserSpeedTemplate,
  useUpdateUserSpeedTemplate,
  useDeleteUserSpeedTemplate,
  UserSpeedTemplate,
  CreateTemplateInput,
} from "@/hooks/useUserSpeedTemplates";
import { motion } from "framer-motion";

const SpeedTemplatesSection = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<UserSpeedTemplate | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: templates = [], isLoading } = useUserSpeedTemplates();
  const createMutation = useCreateUserSpeedTemplate();
  const updateMutation = useUpdateUserSpeedTemplate();
  const deleteMutation = useDeleteUserSpeedTemplate();

  const handleCreate = (data: CreateTemplateInput) => {
    if (editingTemplate) {
      updateMutation.mutate(
        { id: editingTemplate.id, ...data },
        {
          onSuccess: () => {
            setDialogOpen(false);
            setEditingTemplate(null);
          },
        }
      );
    } else {
      createMutation.mutate(data, {
        onSuccess: () => {
          setDialogOpen(false);
        },
      });
    }
  };

  const handleEdit = (template: UserSpeedTemplate) => {
    setEditingTemplate(template);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setDeletingId(id);
  };

  const confirmDelete = () => {
    if (deletingId) {
      deleteMutation.mutate(deletingId, {
        onSuccess: () => setDeletingId(null),
      });
    }
  };

  const handleDialogClose = (open: boolean) => {
    setDialogOpen(open);
    if (!open) setEditingTemplate(null);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
      <Card>
        <CardHeader className="px-4 sm:px-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Timer className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              <CardTitle className="text-base sm:text-lg">My Speed Templates</CardTitle>
            </div>
            <Button
              size="sm"
              onClick={() => setDialogOpen(true)}
              className="h-9 px-3 touch-manipulation"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              <span className="hidden sm:inline">Create</span>
              <span className="sm:hidden">New</span>
            </Button>
          </div>
          <CardDescription className="text-xs sm:text-sm">
            Create custom delivery speeds for drip-feed orders.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-4 sm:px-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : templates.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Timer className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No templates yet</p>
              <p className="text-xs mt-1">Create your first speed template!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {templates.map((template) => (
                <SpeedTemplateCard
                  key={template.id}
                  template={template}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <CreateSpeedTemplateDialog
        open={dialogOpen}
        onOpenChange={handleDialogClose}
        onSubmit={handleCreate}
        isLoading={createMutation.isPending || updateMutation.isPending}
        editingTemplate={editingTemplate}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={(open) => !open && setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Template?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your speed template.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
};

export default SpeedTemplatesSection;
