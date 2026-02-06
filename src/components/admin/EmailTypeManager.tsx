import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { toast } from "@/components/ui/use-toast";
import { Tags, Plus, Edit2, Trash2, Loader2 } from "lucide-react";
import {
  useAllEmailTypes,
  useCreateEmailType,
  useUpdateEmailType,
  useDeleteEmailType,
  EmailType,
  CreateEmailTypeInput,
} from "@/hooks/useEmailTypes";
import EmailTypeDialog from "./EmailTypeDialog";

const EmailTypeManager = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingType, setEditingType] = useState<EmailType | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: emailTypes = [], isLoading } = useAllEmailTypes();
  const createMutation = useCreateEmailType();
  const updateMutation = useUpdateEmailType();
  const deleteMutation = useDeleteEmailType();

  const handleSave = (data: CreateEmailTypeInput) => {
    if (editingType) {
      updateMutation.mutate(
        { id: editingType.id, ...data },
        {
          onSuccess: () => {
            toast({ title: "Email type updated!" });
            setDialogOpen(false);
            setEditingType(null);
          },
          onError: (error: any) => {
            toast({ title: "Failed to update", description: error.message, variant: "destructive" });
          },
        }
      );
    } else {
      createMutation.mutate(data, {
        onSuccess: () => {
          toast({ title: "Email type created!" });
          setDialogOpen(false);
        },
        onError: (error: any) => {
          toast({ title: "Failed to create", description: error.message, variant: "destructive" });
        },
      });
    }
  };

  const handleEdit = (emailType: EmailType) => {
    setEditingType(emailType);
    setDialogOpen(true);
  };

  const handleDelete = () => {
    if (!deletingId) return;
    deleteMutation.mutate(deletingId, {
      onSuccess: () => {
        toast({ title: "Email type deleted!" });
        setDeletingId(null);
      },
      onError: (error: any) => {
        toast({ title: "Failed to delete", description: error.message, variant: "destructive" });
      },
    });
  };

  const handleDialogClose = (open: boolean) => {
    setDialogOpen(open);
    if (!open) setEditingType(null);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Tags className="h-5 w-5 text-primary" />
            <CardTitle>Email Types</CardTitle>
          </div>
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" />
            Add Type
          </Button>
        </div>
        <CardDescription>Manage email categories like Gmail labels</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : emailTypes.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Tags className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No email types yet</p>
            <p className="text-xs mt-1">Create your first email type</p>
          </div>
        ) : (
          <div className="space-y-3">
            {emailTypes.map((emailType) => (
              <div
                key={emailType.id}
                className="flex items-center justify-between p-3 rounded-xl border bg-card hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl">{emailType.icon}</span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium truncate">{emailType.name}</p>
                      <span className={`px-2 py-0.5 rounded text-white text-xs ${emailType.color}`}>
                        {emailType.value}
                      </span>
                      {!emailType.is_active && (
                        <Badge variant="secondary" className="text-xs">Inactive</Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(emailType)}>
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    onClick={() => setDeletingId(emailType.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {/* Create/Edit Dialog */}
      <EmailTypeDialog
        open={dialogOpen}
        onOpenChange={handleDialogClose}
        emailType={editingType}
        onSave={handleSave}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={(open) => !open && setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Email Type?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this email type.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

export default EmailTypeManager;
