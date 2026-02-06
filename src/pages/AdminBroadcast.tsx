import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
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
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/use-toast";
import {
  Mail,
  Send,
  Eye,
  Rocket,
  Wrench,
  Star,
  Megaphone,
  Clock,
  Users,
  CheckCircle2,
  Loader2,
  ImagePlus,
  X,
  Upload,
  Image as ImageIcon,
  FileText,
  Plus,
} from "lucide-react";
import { format } from "date-fns";
import EmailTemplateManager from "@/components/admin/EmailTemplateManager";
import EmailTypeManager from "@/components/admin/EmailTypeManager";
import { useEmailTemplates, EmailTemplate } from "@/hooks/useEmailTemplates";
import { useEmailTypes, EmailType as EmailTypeData, CreateEmailTypeInput } from "@/hooks/useEmailTypes";
import EmailTypeDialog from "@/components/admin/EmailTypeDialog";

interface MediaItem {
  url: string;
  type: "image" | "video";
  name: string;
}

interface BroadcastForm {
  subject: string;
  heading: string;
  content: string;
  emailType: string;
  ctaText: string;
  ctaUrl: string;
  hasCta: boolean;
  media: MediaItem[];
}

// Fallback email types for loading state
const FALLBACK_EMAIL_TYPES = [
  { value: "general", name: "General Update", icon: "📢", color: "bg-green-500" },
];

interface BroadcastRecord {
  id: string;
  subject: string;
  heading: string;
  content: string;
  email_type: string;
  cta_text: string | null;
  cta_url: string | null;
  total_sent: number;
  sent_at: string;
  sent_by: string;
}

const AdminBroadcast = () => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [addTypeDialogOpen, setAddTypeDialogOpen] = useState(false);
  
  // Fetch email types from database
  const { data: emailTypes = FALLBACK_EMAIL_TYPES, refetch: refetchEmailTypes } = useEmailTypes();
  
  const [form, setForm] = useState<BroadcastForm>({
    subject: "",
    heading: "",
    content: "",
    emailType: "general",
    ctaText: "",
    ctaUrl: "",
    hasCta: false,
    media: [],
  });
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedBroadcast, setSelectedBroadcast] = useState<BroadcastRecord | null>(null);
  const [historyDetailOpen, setHistoryDetailOpen] = useState(false);

  // Create email type mutation
  const createEmailTypeMutation = useMutation({
    mutationFn: async (input: CreateEmailTypeInput) => {
      const { data, error } = await supabase
        .from("email_types")
        .insert(input)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast({ title: "Email type created!" });
      refetchEmailTypes();
      queryClient.invalidateQueries({ queryKey: ["email-types"] });
      // Auto-select the new type
      setForm((f) => ({ ...f, emailType: data.value }));
      setAddTypeDialogOpen(false);
    },
    onError: (error: any) => {
      toast({ title: "Failed to create", description: error.message, variant: "destructive" });
    },
  });

  // Fetch email templates
  const { data: templates = [] } = useEmailTemplates();

  // Apply template to form
  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const template = templates.find((t) => t.id === templateId);
    if (template) {
      setForm((f) => ({
        ...f,
        subject: template.subject,
        heading: template.heading,
        content: template.content,
        emailType: template.email_type,
        ctaText: template.cta_text || "",
        ctaUrl: template.cta_url || "",
        hasCta: !!(template.cta_text && template.cta_url),
      }));
      toast({ title: `Template "${template.name}" applied!` });
    }
  };

  // Fetch broadcast history
  const { data: broadcasts, isLoading: loadingHistory } = useQuery({
    queryKey: ["broadcast-history"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("broadcast_emails")
        .select("*")
        .order("sent_at", { ascending: false })
        .limit(10);

      if (error) throw error;
      return data;
    },
  });

  // Fetch user count
  const { data: userCount } = useQuery({
    queryKey: ["user-count"],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .not("email", "is", null);

      if (error) throw error;
      return count || 0;
    },
  });

  // Handle file upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const newMedia: MediaItem[] = [];

    try {
      for (const file of Array.from(files)) {
        // Check file type
        const isImage = file.type.startsWith("image/");
        const isVideo = file.type.startsWith("video/");

        if (!isImage && !isVideo) {
          toast({
            title: "Invalid file type",
            description: `${file.name} is not an image or video`,
            variant: "destructive",
          });
          continue;
        }

        // Check file size (max 10MB for images, 50MB for videos)
        const maxSize = isImage ? 10 * 1024 * 1024 : 50 * 1024 * 1024;
        if (file.size > maxSize) {
          toast({
            title: "File too large",
            description: `${file.name} exceeds ${isImage ? "10MB" : "50MB"} limit`,
            variant: "destructive",
          });
          continue;
        }

        // Generate unique filename
        const ext = file.name.split(".").pop();
        const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;

        // Upload to Supabase storage
        const { error: uploadError } = await supabase.storage
          .from("broadcast-media")
          .upload(filename, file);

        if (uploadError) {
          console.error("Upload error:", uploadError);
          toast({
            title: "Upload failed",
            description: `Failed to upload ${file.name}`,
            variant: "destructive",
          });
          continue;
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from("broadcast-media")
          .getPublicUrl(filename);

        newMedia.push({
          url: urlData.publicUrl,
          type: isImage ? "image" : "video",
          name: file.name,
        });
      }

      if (newMedia.length > 0) {
        setForm((f) => ({ ...f, media: [...f.media, ...newMedia] }));
        toast({
          title: "Upload successful",
          description: `${newMedia.length} file(s) uploaded`,
        });
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Upload failed",
        description: "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Remove media
  const removeMedia = (index: number) => {
    setForm((f) => ({
      ...f,
      media: f.media.filter((_, i) => i !== index),
    }));
  };

  // Send broadcast mutation
  const sendBroadcast = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("send-broadcast-email", {
        body: {
          subject: form.subject,
          heading: form.heading,
          content: form.content,
          emailType: form.emailType,
          ctaText: form.hasCta ? form.ctaText : undefined,
          ctaUrl: form.hasCta ? form.ctaUrl : undefined,
          media: form.media.length > 0 ? form.media : undefined,
        },
      });

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast({
        title: "Broadcast Started! 🚀",
        description: `Sending emails to ${data?.totalUsers || userCount} users in background.`,
      });
      // Reset form
      setForm({
        subject: "",
        heading: "",
        content: "",
        emailType: "general",
        ctaText: "",
        ctaUrl: "",
        hasCta: false,
        media: [],
      });
      setConfirmOpen(false);
      // Refresh history after a delay
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["broadcast-history"] });
      }, 3000);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send broadcast",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getEmailTypeConfig = (type: string) => {
    const found = emailTypes.find((t) => t.value === type);
    return found || { value: "general", name: "General", icon: "📢", color: "bg-green-500" };
  };

  const isFormValid = form.subject.trim() && form.heading.trim() && form.content.trim();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-primary/10">
            <Mail className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Email Broadcast</h1>
            <p className="text-muted-foreground">Send announcements to all users</p>
          </div>
          {userCount !== undefined && (
            <Badge variant="secondary" className="ml-auto gap-1">
              <Users className="h-3.5 w-3.5" />
              {userCount} users
            </Badge>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Composer Card */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="h-5 w-5" />
                Compose Email
              </CardTitle>
              <CardDescription>
                Create a professional branded email to send to all users
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Template Selector */}
              {templates.length > 0 && (
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Use Template
                  </Label>
                  <Select
                    value={selectedTemplateId}
                    onValueChange={handleTemplateSelect}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a template to auto-fill..." />
                    </SelectTrigger>
                    <SelectContent>
                      {templates.map((template) => (
                        <SelectItem key={template.id} value={template.id}>
                          <span className="flex items-center gap-2">
                            <span>{template.icon}</span>
                            <span>{template.name}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Select a template to auto-fill the form, then customize as needed
                  </p>
                </div>
              )}

              {/* Email Type */}
              <div className="space-y-2">
                <Label>Email Type</Label>
                <Select
                  value={form.emailType}
                  onValueChange={(value) => {
                    if (value === "__add_new__") {
                      setAddTypeDialogOpen(true);
                    } else {
                      setForm((f) => ({ ...f, emailType: value }));
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {emailTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <span className="flex items-center gap-2">
                          <span>{type.icon}</span>
                          <span>{type.name}</span>
                        </span>
                      </SelectItem>
                    ))}
                    <div className="border-t my-1" />
                    <SelectItem value="__add_new__" className="text-primary font-medium">
                      <span className="flex items-center gap-2">
                        <span>➕</span>
                        <span>Add New Type...</span>
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Add Email Type Dialog */}
              <EmailTypeDialog
                open={addTypeDialogOpen}
                onOpenChange={setAddTypeDialogOpen}
                emailType={null}
                onSave={(data) => createEmailTypeMutation.mutate(data)}
                isLoading={createEmailTypeMutation.isPending}
              />

              {/* Subject Line */}
              <div className="space-y-2">
                <Label htmlFor="subject">Subject Line</Label>
                <Input
                  id="subject"
                  placeholder="e.g., Exciting New Feature Launch! 🚀"
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                />
                <p className="text-xs text-muted-foreground">
                  This appears in the inbox preview
                </p>
              </div>

              {/* Heading */}
              <div className="space-y-2">
                <Label htmlFor="heading">Email Heading</Label>
                <Input
                  id="heading"
                  placeholder="e.g., Introducing Quick Drip Feed!"
                  value={form.heading}
                  onChange={(e) => setForm((f) => ({ ...f, heading: e.target.value }))}
                />
                <p className="text-xs text-muted-foreground">
                  Main title displayed in the email body
                </p>
              </div>

              {/* Content */}
              <div className="space-y-2">
                <Label htmlFor="content">Email Content</Label>
                <Textarea
                  id="content"
                  placeholder="Write your message here...

🎉 Feature 1: Description
⚡ Feature 2: Description

You can use emojis and multiple paragraphs!"
                  className="min-h-[200px] resize-y"
                  value={form.content}
                  onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                />
                <p className="text-xs text-muted-foreground">
                  Supports emojis, line breaks, and paragraphs
                </p>
              </div>

              {/* Media Upload Section */}
              <div className="space-y-3">
                <Label>Media Attachments</Label>
                <div className="border-2 border-dashed rounded-xl p-4 bg-muted/20 hover:bg-muted/30 transition-colors">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <div className="flex flex-col items-center gap-3">
                    {uploading ? (
                      <>
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-sm text-muted-foreground">Uploading...</p>
                      </>
                    ) : (
                      <>
                        <div className="p-3 rounded-full bg-primary/10">
                          <ImagePlus className="h-6 w-6 text-primary" />
                        </div>
                        <div className="text-center">
                          <p className="font-medium text-sm">Add Images or Videos</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            Images up to 10MB, Videos up to 50MB
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          Choose Files
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {/* Media Preview Grid */}
                {form.media.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {form.media.map((item, index) => (
                      <div
                        key={index}
                        className="relative group rounded-xl overflow-hidden border bg-muted aspect-video"
                      >
                        {item.type === "image" ? (
                          <img
                            src={item.url}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
                            <div className="text-center">
                              <ImageIcon className="h-8 w-8 mx-auto text-primary/60" />
                              <p className="text-xs text-muted-foreground mt-1 truncate px-2">
                                {item.name}
                              </p>
                            </div>
                          </div>
                        )}
                        <button
                          onClick={() => removeMedia(index)}
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/60 to-transparent">
                          <Badge variant="secondary" className="text-xs">
                            {item.type}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* CTA Section */}
              <div className="space-y-4 p-4 rounded-lg border bg-muted/30">
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="hasCta"
                    checked={form.hasCta}
                    onCheckedChange={(checked) =>
                      setForm((f) => ({ ...f, hasCta: checked === true }))
                    }
                  />
                  <Label htmlFor="hasCta" className="cursor-pointer">
                    Add Call-to-Action Button
                  </Label>
                </div>

                {form.hasCta && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="ctaText">Button Text</Label>
                      <Input
                        id="ctaText"
                        placeholder="e.g., Learn More"
                        value={form.ctaText}
                        onChange={(e) => setForm((f) => ({ ...f, ctaText: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="ctaUrl">Button URL</Label>
                      <Input
                        id="ctaUrl"
                        placeholder="https://digitalfame.store/..."
                        value={form.ctaUrl}
                        onChange={(e) => setForm((f) => ({ ...f, ctaUrl: e.target.value }))}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setPreviewOpen(true)}
                  disabled={!isFormValid}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => setConfirmOpen(true)}
                  disabled={!isFormValid || sendBroadcast.isPending}
                >
                  {sendBroadcast.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4 mr-2" />
                  )}
                  Send to All Users
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* History Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Recent Broadcasts
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingHistory ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : broadcasts?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Mail className="h-10 w-10 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">No broadcasts yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {broadcasts?.map((broadcast) => {
                    const config = getEmailTypeConfig(broadcast.email_type);
                    return (
                      <button
                        key={broadcast.id}
                        onClick={() => {
                          setSelectedBroadcast(broadcast);
                          setHistoryDetailOpen(true);
                        }}
                        className="w-full p-3 rounded-lg border bg-card hover:bg-muted/50 hover:border-primary/30 transition-all cursor-pointer text-left group"
                      >
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-lg ${config.color}/10 group-hover:scale-110 transition-transform`}>
                            <span className="text-lg">{config.icon}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                              {broadcast.subject}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {format(new Date(broadcast.sent_at), "MMM d, yyyy 'at' h:mm a")}
                            </p>
                          </div>
                          <Badge variant="secondary" className="shrink-0 gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            {broadcast.total_sent}
                          </Badge>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Template Manager Section */}
        <EmailTemplateManager />
        
        {/* Email Type Manager Section */}
        <EmailTypeManager />
      </div>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Email Preview</DialogTitle>
            <DialogDescription>
              This is how your email will appear to recipients
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border bg-muted p-6">
            {/* Simulated Email Preview */}
            <div className="max-w-md mx-auto">
              {/* Header */}
              <div className="text-center py-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/60 mx-auto" />
                <p className="mt-3 text-xl font-bold gradient-text">
                  Digital Fame
                </p>
              </div>
              {/* Gradient Bar */}
              <div className="h-1 rounded bg-gradient-to-r from-primary via-primary/60 to-accent mb-6" />
              {/* Card */}
              <div className="bg-card rounded-2xl p-8 shadow-sm border">
                <div className="text-center mb-6">
                  <span className="text-4xl">
                    {getEmailTypeConfig(form.emailType).icon}
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-center text-foreground mb-6">
                  {form.heading || "Email Heading"}
                </h2>
                <div className="space-y-4 text-muted-foreground">
                  {(form.content || "Your email content will appear here...")
                    .split("\n")
                    .filter((p) => p.trim())
                    .map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                </div>

                {/* Media Preview in Email */}
                {form.media.length > 0 && (
                  <div className="mt-6 space-y-4">
                    {form.media.map((item, index) => (
                      <div key={index} className="rounded-xl overflow-hidden border">
                        {item.type === "image" ? (
                          <img
                            src={item.url}
                            alt={item.name}
                            className="w-full h-auto"
                          />
                        ) : (
                          <div className="aspect-video bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                            <div className="text-center p-4">
                              <ImageIcon className="h-10 w-10 mx-auto text-primary/60 mb-2" />
                              <p className="text-sm text-muted-foreground">
                                Video: {item.name}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                (Videos appear as links in email)
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {form.hasCta && form.ctaText && (
                  <div className="text-center mt-8">
                    <span className="inline-block px-8 py-3 rounded-xl bg-gradient-to-r from-primary via-purple-500 to-cyan-500 text-white font-semibold">
                      {form.ctaText}
                    </span>
                  </div>
                )}
              </div>
              {/* Footer */}
              <div className="text-center mt-6 text-sm text-muted-foreground">
                <p className="text-primary mb-2">Grow your digital presence ✨</p>
                <p>Instagram • Twitter • Website</p>
                <p className="mt-2">© 2026 Digital Fame</p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirm Dialog */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Send Broadcast Email?</AlertDialogTitle>
            <AlertDialogDescription>
              This will send "{form.subject}" to all {userCount} registered users.
              {form.media.length > 0 && ` Includes ${form.media.length} media attachment(s).`}
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => sendBroadcast.mutate()}
              disabled={sendBroadcast.isPending}
            >
              {sendBroadcast.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              Send to All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* History Detail Dialog */}
      <Dialog open={historyDetailOpen} onOpenChange={setHistoryDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedBroadcast && (
                <>
                  <span className="text-xl">
                    {getEmailTypeConfig(selectedBroadcast.email_type).icon}
                  </span>
                  Broadcast Details
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {selectedBroadcast && format(new Date(selectedBroadcast.sent_at), "EEEE, MMMM d, yyyy 'at' h:mm a")}
            </DialogDescription>
          </DialogHeader>

          {selectedBroadcast && (
            <div className="space-y-6">
              {/* Stats Bar */}
              <div className="flex gap-4 flex-wrap">
                <Badge variant="secondary" className="gap-1.5 px-3 py-1.5">
                  <Users className="h-3.5 w-3.5" />
                  Sent to {selectedBroadcast.total_sent} users
                </Badge>
                <Badge variant="outline" className="gap-1.5 px-3 py-1.5">
                  {getEmailTypeConfig(selectedBroadcast.email_type).icon} {getEmailTypeConfig(selectedBroadcast.email_type).name}
                </Badge>
              </div>

              {/* Email Preview Card */}
              <div className="rounded-xl border bg-muted/30 p-6">
                <div className="max-w-md mx-auto">
                  {/* Header */}
                  <div className="text-center py-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/60 mx-auto" />
                    <p className="mt-3 text-xl font-bold gradient-text">
                      Digital Fame
                    </p>
                  </div>
                  {/* Gradient Bar */}
                  <div className="h-1 rounded bg-gradient-to-r from-primary via-primary/60 to-accent mb-6" />
                  {/* Card */}
                  <div className="bg-card rounded-2xl p-8 shadow-sm border">
                    <div className="text-center mb-6">
                      <span className="text-4xl">
                        {getEmailTypeConfig(selectedBroadcast.email_type).icon}
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold text-center text-foreground mb-6">
                      {selectedBroadcast.heading}
                    </h2>
                    <div className="space-y-4 text-muted-foreground">
                      {selectedBroadcast.content
                        .split("\n")
                        .filter((p) => p.trim())
                        .map((paragraph, i) => (
                          <p key={i}>{paragraph}</p>
                        ))}
                    </div>

                    {selectedBroadcast.cta_text && selectedBroadcast.cta_url && (
                      <div className="text-center mt-8">
                        <a
                          href={selectedBroadcast.cta_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block px-8 py-3 rounded-xl bg-gradient-to-r from-primary via-purple-500 to-cyan-500 text-white font-semibold hover:opacity-90 transition-opacity"
                        >
                          {selectedBroadcast.cta_text}
                        </a>
                      </div>
                    )}
                  </div>
                  {/* Footer */}
                  <div className="text-center mt-6 text-sm text-muted-foreground">
                    <p className="text-primary mb-2">Grow your digital presence ✨</p>
                    <p>Instagram • Twitter • Website</p>
                    <p className="mt-2">© 2026 Digital Fame</p>
                  </div>
                </div>
              </div>

              {/* Raw Data Section */}
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-muted-foreground">Email Details</h4>
                <div className="grid gap-3 text-sm">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Subject Line</span>
                    <span className="font-medium">{selectedBroadcast.subject}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Email Type</span>
                    <span className="font-medium">{getEmailTypeConfig(selectedBroadcast.email_type).icon} {getEmailTypeConfig(selectedBroadcast.email_type).name}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Recipients</span>
                    <span className="font-medium">{selectedBroadcast.total_sent} users</span>
                  </div>
                  {selectedBroadcast.cta_url && (
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">CTA Link</span>
                      <a 
                        href={selectedBroadcast.cta_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="font-medium text-primary hover:underline truncate max-w-[200px]"
                      >
                        {selectedBroadcast.cta_url}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default AdminBroadcast;
