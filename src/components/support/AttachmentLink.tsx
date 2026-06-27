import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Image as ImageIcon, File, Loader2 } from "lucide-react";

interface AttachmentLinkProps {
  filePath: string;
  fileName: string;
  mimeType: string;
}

export function AttachmentLink({ filePath, fileName, mimeType }: AttachmentLinkProps) {
  const isImage = mimeType.startsWith("image/");
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const ensureSignedUrl = async () => {
    if (url) return url;
    setLoading(true);
    const { data, error } = await supabase.storage
      .from("ticket-attachments")
      .createSignedUrl(filePath, 60 * 10); // 10 minutes
    setLoading(false);
    if (error || !data?.signedUrl) return null;
    setUrl(data.signedUrl);
    return data.signedUrl;
  };

  useEffect(() => {
    setUrl(null);
  }, [filePath]);

  const handleClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (url) return;
    e.preventDefault();
    const signed = await ensureSignedUrl();
    if (signed) window.open(signed, "_blank", "noopener,noreferrer");
  };

  return (
    <a
      href={url ?? "#"}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className="p-2 rounded-lg border hover:bg-secondary/50 transition-colors flex items-center gap-2 text-sm"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />
      ) : isImage ? (
        <ImageIcon className="w-4 h-4 text-primary flex-shrink-0" />
      ) : (
        <File className="w-4 h-4 text-muted-foreground flex-shrink-0" />
      )}
      <span className="truncate">{fileName}</span>
    </a>
  );
}
