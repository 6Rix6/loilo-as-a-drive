"use client";

import { useState, useCallback, useRef, useEffect } from "react";

// ----- Types -----
interface Document {
  id: number;
  name: string;
  extension: string;
  author_id: number;
  timestamp: string;
  asset_proxy: string | null;
}

interface Subfolder {
  id: number;
  name: string;
  root_id: number;
  updated_at: string;
}

interface FolderContents {
  id: number;
  name: string | null;
  trash: boolean;
  ancestor_trash: boolean;
  parent_id: number | null;
  root_id: number;
  root_group_type: number;
  documents: Document[];
  subfolders: Subfolder[];
}

interface BreadcrumbItem {
  id: string;
  name: string;
}

// ----- Helpers -----
function getExtensionInfo(ext: string): { icon: string; color: string } {
  const map: Record<string, { icon: string; color: string }> = {
    ".jpg": { icon: "🖼️", color: "#22c55e" },
    ".jpeg": { icon: "🖼️", color: "#22c55e" },
    ".png": { icon: "🖼️", color: "#22c55e" },
    ".gif": { icon: "🖼️", color: "#22c55e" },
    ".webp": { icon: "🖼️", color: "#22c55e" },
    ".svg": { icon: "🖼️", color: "#22c55e" },
    ".pdf": { icon: "📑", color: "#ef4444" },
    ".doc": { icon: "📝", color: "#3b82f6" },
    ".docx": { icon: "📝", color: "#3b82f6" },
    ".xls": { icon: "📊", color: "#22c55e" },
    ".xlsx": { icon: "📊", color: "#22c55e" },
    ".ppt": { icon: "📽️", color: "#f59e0b" },
    ".pptx": { icon: "📽️", color: "#f59e0b" },
    ".zip": { icon: "📦", color: "#a855f7" },
    ".rar": { icon: "📦", color: "#a855f7" },
    ".mp4": { icon: "🎬", color: "#ec4899" },
    ".mp3": { icon: "🎵", color: "#06b6d4" },
    ".txt": { icon: "📄", color: "#71717a" },
    ".csv": { icon: "📊", color: "#22c55e" },
    ".lnfragment": { icon: "🧩", color: "#6366f1" },
  };
  return map[ext.toLowerCase()] || { icon: "📄", color: "#71717a" };
}

function formatDate(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return "今日";
  if (days === 1) return "昨日";
  if (days < 7) return `${days}日前`;
  return date.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// ----- Components -----
function TokenInput({
  token,
  onTokenChange,
  onConnect,
  loading,
}: {
  token: string;
  onTokenChange: (v: string) => void;
  onConnect: () => void;
  loading: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex-1 max-w-md">
        <input
          id="auth-token-input"
          type="password"
          placeholder="認証トークンを入力…"
          value={token}
          onChange={(e) => onTokenChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onConnect()}
          className="w-full h-10 px-4 pr-10 rounded-lg bg-surface border border-border text-foreground text-sm placeholder:text-text-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-all"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
      </div>
      <button
        id="connect-button"
        onClick={onConnect}
        disabled={!token || loading}
        className="h-10 px-5 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
      >
        {loading ? "接続中…" : "接続"}
      </button>
    </div>
  );
}

function Breadcrumbs({
  items,
  onNavigate,
}: {
  items: BreadcrumbItem[];
  onNavigate: (index: number) => void;
}) {
  return (
    <nav className="flex items-center gap-1 text-sm overflow-x-auto pb-1">
      {items.map((item, index) => (
        <span key={item.id} className="flex items-center gap-1 shrink-0">
          {index > 0 && <span className="text-text-muted mx-1">/</span>}
          {index < items.length - 1 ? (
            <button
              onClick={() => onNavigate(index)}
              className="text-text-secondary hover:text-accent transition-colors cursor-pointer"
            >
              {item.name}
            </button>
          ) : (
            <span className="text-foreground font-medium">{item.name}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

function FolderItem({
  folder,
  onClick,
  index,
}: {
  folder: Subfolder;
  onClick: () => void;
  index: number;
}) {
  return (
    <button
      id={`folder-${folder.id}`}
      onClick={onClick}
      className="fade-in group flex items-center gap-3 p-3 rounded-xl bg-surface border border-border hover:border-accent/40 hover:bg-surface-hover transition-all cursor-pointer"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <div className="shrink-0 w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-xl group-hover:bg-accent/20 transition-colors">
        📁
      </div>
      <div className="flex-1 text-left min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {folder.name}
        </p>
        <p className="text-xs text-text-muted mt-0.5">
          {formatDate(folder.updated_at)}
        </p>
      </div>
      <svg
        className="shrink-0 w-4 h-4 text-text-muted group-hover:text-accent transition-colors"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <polyline points="9 18 15 12 9 6" />
      </svg>
    </button>
  );
}

function FileItem({ doc, index }: { doc: Document; index: number }) {
  const { icon, color } = getExtensionInfo(doc.extension);

  return (
    <div
      id={`file-${doc.id}`}
      className="fade-in group flex items-center gap-3 p-3 rounded-xl bg-surface border border-border hover:border-border hover:bg-surface-hover transition-all"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <div
        className="shrink-0 w-10 h-10 rounded-lg flex items-center justify-center text-xl"
        style={{ backgroundColor: `${color}15` }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {doc.name}
          <span className="text-text-muted">{doc.extension}</span>
        </p>
        <p className="text-xs text-text-muted mt-0.5">
          {formatDate(doc.timestamp)}
        </p>
      </div>
    </div>
  );
}

function SkeletonLoader() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 p-3 rounded-xl border border-border"
        >
          <div className="w-10 h-10 rounded-lg shimmer" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 rounded shimmer" />
            <div className="h-3 w-1/3 rounded shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-5xl mb-4 opacity-40">📂</div>
      <p className="text-text-muted text-sm">{message}</p>
    </div>
  );
}

function UploadArea({
  onUpload,
  uploading,
  uploadProgress,
}: {
  onUpload: (files: FileList) => void;
  uploading: boolean;
  uploadProgress: string;
}) {
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="relative">
      <div
        className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
          dragOver
            ? "drop-zone-active border-accent bg-accent/5"
            : "border-border hover:border-text-muted"
        } ${uploading ? "pointer-events-none opacity-60" : "cursor-pointer"}`}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files.length > 0) {
            onUpload(e.dataTransfer.files);
          }
        }}
      >
        <input
          ref={fileInputRef}
          id="file-upload-input"
          type="file"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onUpload(e.target.files);
              e.target.value = "";
            }
          }}
        />
        {uploading ? (
          <div className="space-y-3">
            <div className="text-2xl">⬆️</div>
            <p className="text-sm text-text-secondary">{uploadProgress}</p>
            <div className="w-48 h-1 bg-surface-hover rounded-full overflow-hidden mx-auto">
              <div className="h-full w-1/4 bg-accent rounded-full progress-bar" />
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-2xl">{dragOver ? "📥" : "☁️"}</div>
            <p className="text-sm text-text-secondary">
              クリックまたはドラッグ&ドロップでアップロード
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ----- Main Page -----
export default function Home() {
  const [authToken, setAuthToken] = useState("");
  const [connected, setConnected] = useState(false);
  const [contents, setContents] = useState<FolderContents | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([
    { id: "private", name: "マイフォルダ" },
  ]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [uploadResult, setUploadResult] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const currentFolderId = breadcrumbs[breadcrumbs.length - 1].id;

  const fetchContents = useCallback(
    async (folderId: string) => {
      if (!authToken) return;
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `/api/proxy/contents?id=${folderId}&auth_token=${encodeURIComponent(authToken)}`,
        );
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || `Error: ${res.status}`);
        }
        const data: FolderContents = await res.json();
        setContents(data);
        setConnected(true);
      } catch (e) {
        setError((e as Error).message);
        setContents(null);
      } finally {
        setLoading(false);
      }
    },
    [authToken],
  );

  const handleConnect = useCallback(() => {
    setBreadcrumbs([{ id: "private", name: "マイフォルダ" }]);
    fetchContents("private");
  }, [fetchContents]);

  const handleFolderClick = useCallback(
    (folder: Subfolder) => {
      setBreadcrumbs((prev) => [
        ...prev,
        { id: String(folder.id), name: folder.name },
      ]);
      fetchContents(String(folder.id));
    },
    [fetchContents],
  );

  const handleBreadcrumbNavigate = useCallback(
    (index: number) => {
      const newBreadcrumbs = breadcrumbs.slice(0, index + 1);
      setBreadcrumbs(newBreadcrumbs);
      fetchContents(newBreadcrumbs[newBreadcrumbs.length - 1].id);
    },
    [breadcrumbs, fetchContents],
  );

  const handleUpload = useCallback(
    async (files: FileList) => {
      if (!authToken || files.length === 0) return;

      setUploading(true);
      setUploadResult(null);

      try {
        const file = files[0];
        setUploadProgress(`「${file.name}」をアップロード中…`);

        const formData = new FormData();
        formData.set("file", file);
        formData.set("auth_token", authToken);
        formData.set(
          "group_id",
          currentFolderId === "private" ? "private" : currentFolderId,
        );

        const res = await fetch("/api/proxy/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Upload failed");
        }

        setUploadResult({
          type: "success",
          message: `「${file.name}」のアップロードが完了しました`,
        });

        // Refresh folder contents
        fetchContents(currentFolderId);
      } catch (e) {
        setUploadResult({
          type: "error",
          message: `アップロード失敗: ${(e as Error).message}`,
        });
      } finally {
        setUploading(false);
        setUploadProgress("");
      }
    },
    [authToken, currentFolderId, fetchContents],
  );

  // Auto-dismiss upload result
  useEffect(() => {
    if (uploadResult) {
      const timer = setTimeout(() => setUploadResult(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [uploadResult]);

  const totalItems =
    (contents?.subfolders?.length || 0) + (contents?.documents?.length || 0);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-card border-b border-border px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
              <span className="text-lg">☁️</span>
            </div>
            <h1 className="text-lg font-semibold tracking-tight">
              Loilo Drive
            </h1>
          </div>
          <TokenInput
            token={authToken}
            onTokenChange={setAuthToken}
            onConnect={handleConnect}
            loading={loading && !connected}
          />
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-6 py-6 space-y-6">
        {!connected && !error && (
          <div className="flex flex-col items-center justify-center py-32 text-center space-y-4">
            <div className="w-20 h-20 rounded-2xl bg-accent/10 flex items-center justify-center text-4xl">
              ☁️
            </div>
            <h2 className="text-xl font-semibold">Loilo Driveへようこそ</h2>
            <p className="text-text-muted text-sm max-w-sm">
              認証トークンを入力して「接続」をクリックすると、
              マイフォルダの内容を閲覧できます。
            </p>
          </div>
        )}

        {error && (
          <div className="fade-in bg-error/10 border border-error/20 rounded-xl p-4 flex items-start gap-3">
            <span className="text-error text-lg shrink-0">⚠️</span>
            <div>
              <p className="text-sm font-medium text-error">接続エラー</p>
              <p className="text-xs text-error/70 mt-1">{error}</p>
            </div>
          </div>
        )}

        {connected && (
          <>
            {/* Breadcrumbs + stats */}
            <div className="flex items-center justify-between gap-4">
              <Breadcrumbs
                items={breadcrumbs}
                onNavigate={handleBreadcrumbNavigate}
              />
              {!loading && contents && (
                <span className="text-xs text-text-muted shrink-0">
                  {totalItems} アイテム
                </span>
              )}
            </div>

            {/* Upload area */}
            <UploadArea
              onUpload={handleUpload}
              uploading={uploading}
              uploadProgress={uploadProgress}
            />

            {/* Upload result toast */}
            {uploadResult && (
              <div
                className={`fade-in rounded-xl p-3 flex items-center gap-2 text-sm ${
                  uploadResult.type === "success"
                    ? "bg-success/10 border border-success/20 text-success"
                    : "bg-error/10 border border-error/20 text-error"
                }`}
              >
                <span>{uploadResult.type === "success" ? "✅" : "❌"}</span>
                <span>{uploadResult.message}</span>
              </div>
            )}

            {/* Content listing */}
            {loading ? (
              <SkeletonLoader />
            ) : contents ? (
              <div className="space-y-4">
                {/* Folders */}
                {contents.subfolders.length > 0 && (
                  <div>
                    <h3 className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2 px-1">
                      フォルダ
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {contents.subfolders.map((folder, i) => (
                        <FolderItem
                          key={folder.id}
                          folder={folder}
                          onClick={() => handleFolderClick(folder)}
                          index={i}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Files */}
                {contents.documents.length > 0 && (
                  <div>
                    <h3 className="text-xs font-medium text-text-muted uppercase tracking-wider mb-2 px-1">
                      ファイル
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {contents.documents.map((doc, i) => (
                        <FileItem
                          key={doc.id}
                          doc={doc}
                          index={i + (contents.subfolders?.length || 0)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {totalItems === 0 && (
                  <EmptyState message="このフォルダは空です" />
                )}
              </div>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}
