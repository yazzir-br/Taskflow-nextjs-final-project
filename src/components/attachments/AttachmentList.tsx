
interface Attachment {
    name: string;
    url: string;
    key: string;
    size: number;
    type: string;
  }
  
  interface AttachmentListProps {
    attachments: Attachment[];
  }
  
  function formatFileSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
  
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  
  export default function AttachmentList({
    attachments,
  }: AttachmentListProps) {
    if (attachments.length === 0) {
      return (
        <p className="mt-2 text-sm text-slate-500">
          No attachments uploaded yet.
        </p>
      );
    }
  
    return (
      <ul className="mt-4 space-y-3">
        {attachments.map((attachment) => (
          <li
            key={attachment.key}
            className="flex flex-col gap-3 rounded-lg border border-slate-200 p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="break-all text-sm font-medium text-slate-900">
                {attachment.name}
              </p>
  
              <p className="mt-1 text-xs text-slate-500">
                {attachment.type} · {formatFileSize(attachment.size)}
              </p>
            </div>
  
            <div className="flex shrink-0 gap-3">
              <a
                href={attachment.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                Open
              </a>
  
              <a
                href={attachment.url}
                download={attachment.name}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-slate-600 hover:underline"
              >
                Download
              </a>
            </div>
          </li>
        ))}
      </ul>
    );
  }
  