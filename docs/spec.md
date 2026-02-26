# SimpleLink - 個人用ナレッジベース

## 📝 プロジェクト概要

### コンセプト

- **シンプルで軽量**なWebベースのノートアプリ
- **X（Twitter）風のリンク機能**で知識をつなぐ
- **個人利用・セルフホスト前提**

### 主要な特徴

- ノートとメモの統合（タイトルの有無で自動判別）
- 返信・引用でノート同士を関連付け
- Markdown対応
- GitHub風アクティビティビュー
- リアルタイム同期（保存時）

---

## 🗄 データベース設計

### テーブル構成

```sql
-- ノート（メモも含む統合テーブル）
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  content TEXT NOT NULL,
  reply_to_id UUID REFERENCES notes(id) ON DELETE SET NULL,
  repost_of_id UUID REFERENCES notes(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- タイトル抽出用（検索・ソート用）
ALTER TABLE notes 
ADD COLUMN title_extracted TEXT 
GENERATED ALWAYS AS (
  CASE 
    WHEN content ~ '^#\s+.+' THEN 
      SUBSTRING(content FROM '^#\s+(.+)')
    ELSE NULL
  END
) STORED;

-- インデックス
CREATE INDEX idx_notes_user_created ON notes(user_id, created_at DESC);
CREATE INDEX idx_notes_reply_to ON notes(reply_to_id) WHERE reply_to_id IS NOT NULL;
CREATE INDEX idx_notes_repost_of ON notes(repost_of_id) WHERE repost_of_id IS NOT NULL;
CREATE INDEX idx_notes_deleted ON notes(deleted_at) WHERE deleted_at IS NOT NULL;

-- タイトル検索用
CREATE INDEX idx_notes_title_extracted 
  ON notes(title_extracted) 
  WHERE title_extracted IS NOT NULL;

-- 全文検索用
CREATE INDEX idx_notes_content_fts 
  ON notes USING GIN(to_tsvector('english', content));

-- 曖昧検索用（タグ検索もこれで対応）
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_notes_content_trgm 
  ON notes USING GIN(content gin_trgm_ops);

-- updated_at自動更新トリガー
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER notes_updated_at
  BEFORE UPDATE ON notes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
```

### Row Level Security (RLS)

```sql
-- RLSを有効化
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- 閲覧権限（自分の削除されていないノートのみ）
CREATE POLICY "users_select_own_notes"
  ON notes FOR SELECT
  USING (
    auth.uid() = user_id AND 
    deleted_at IS NULL
  );

-- 作成権限
CREATE POLICY "users_insert_own_notes"
  ON notes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 更新権限
CREATE POLICY "users_update_own_notes"
  ON notes FOR UPDATE
  USING (auth.uid() = user_id);

-- 削除権限（論理削除用）
CREATE POLICY "users_delete_own_notes"
  ON notes FOR UPDATE
  USING (auth.uid() = user_id);
```

---

## ✅ 機能要件

### コア機能

- [ ] ノート作成・編集（Markdown）
- [ ] タイトルの有無で自動判別（`# タイトル`）
- [ ] 返信機能（reply_to_id）
- [ ] 引用機能（repost_of_id）
- [ ] タグ機能（`#タグ`をcontent内で検索）
- [ ] 全文検索
- [ ] 画像アップロード（Supabase Storage）
- [ ] 論理削除
- [ ] 競合検知・警告

### UI機能

- [ ] タイムライン表示
- [ ] GitHub風アクティビティビュー（草）
- [ ] 保存時同期
- [ ] Cmd+S 保存
- [ ] オプション：自動保存（5分）

### Import/Export

- [ ] Markdown (.md) エクスポート
- [ ] Markdown (.md) インポート

---

## 🛠 技術スタック

### フロントエンド

- **Next.js 14** (App Router)
- **TypeScript**
- **TailwindCSS**
- **shadcn/ui**
- **TipTap** (Markdownエディタ)
- **React Query** (サーバーステート)
- **Zustand** (クライアントステート)

### バックエンド

- **Supabase (セルフホスト版)**
    - PostgreSQL 15
    - PostgREST
    - GoTrue (認証)
    - Storage (画像管理)

### インフラ

- **Docker Compose**
- **セルフホスト** (VPS)

---

## 🏗 アーキテクチャ

```
┌─────────────────────────────────────────────────┐
│              Docker Compose                      │
├─────────────────────────────────────────────────┤
│                                                  │
│  ┌──────────────────────────────────┐           │
│  │      Frontend (Next.js)          │           │
│  │         Port: 3000               │           │
│  └──────────────────────────────────┘           │
│                   ↓ ↑                            │
│  ┌──────────────────────────────────┐           │
│  │   Supabase (Self-hosted)         │           │
│  ├──────────────────────────────────┤           │
│  │ - Kong (API Gateway)             │           │
│  │ - PostgREST (REST API)           │           │
│  │ - GoTrue (Auth)                  │           │
│  │ - Storage (Images)               │           │
│  │ - Studio (Admin) - Port: 3001   │           │
│  │ - PostgreSQL 15                  │           │
│  └──────────────────────────────────┘           │
│                                                  │
│  ┌──────────────────────────────────┐           │
│  │    Volume (永続化)                │           │
│  │    ./data/postgres               │           │
│  │    ./data/storage                │           │
│  └──────────────────────────────────┘           │
└─────────────────────────────────────────────────┘
```

---

## 🎨 UI/UX 設計

### レイアウト

```
┌─────────────────────────────────────────┐
│ [Logo]  [検索]        [設定] [ユーザー] │
├─────────────────────────────────────────┤
│ サイド │    メインコンテンツ              │
│ バー   │                                 │
│       │  ┌──────────────────┐          │
│ ✏️ 新規 │  │ クイック入力        │          │
│ 📄 すべて│  │ (title省略可)      │          │
│ 📊 統計 │  └──────────────────┘          │
│ 🔍 検索 │                              │
│       │  ┌──────────────────┐          │
│       │  │ # ノートタイトル    │          │
│       │  │ 本文のプレビュー...  │          │
│       │  │ [💬返信][🔁引用]   │          │
│       │  └──────────────────┘          │
│       │  ┌──────────────────┐          │
│       │  │ 💬 への返信         │          │
│       │  │ 返信の内容...       │          │
│       │  └──────────────────┘          │
└─────────┴──────────────────────────────┘
```

### 主要画面

```
/                - タイムライン
/notes/:id       - ノート編集
/activity        - アクティビティビュー（草）
/search          - 検索
/settings        - 設定
  /import        - インポート
  /export        - エクスポート
```

### ノート表示の分岐

```typescript
// タイトルの有無で表示を変える
const hasTitle = (content: string): boolean => {
  return /^#\s+.+/m.test(content);
};

const extractTitle = (content: string): string | null => {
  const match = content.match(/^#\s+(.+)/m);
  return match ? match[1].trim() : null;
};

const getPreviewContent = (content: string): string => {
  return content.replace(/^#\s+.+\n?/m, '').trim();
};

// 表示コンポーネント
{notes.map(note => {
  const title = extractTitle(note.content);
  const preview = getPreviewContent(note.content);
  
  return title ? (
    // ノート表示（カード）
    <div className="border rounded-lg p-4 mb-4">
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="text-gray-600 line-clamp-3">{preview}</p>
      <div className="flex gap-2 mt-2">
        <button onClick={() => createReply(note.id)}>💬 返信</button>
        <button onClick={() => createRepost(note.id)}>🔁 引用</button>
      </div>
    </div>
  ) : (
    // メモ表示（コンパクト）
    <div className="border-l-2 border-gray-300 pl-3 py-2 mb-2">
      <p>{note.content}</p>
      <time className="text-xs text-gray-500">
        {formatDate(note.created_at)}
      </time>
    </div>
  );
})}
```

---

## 💻 実装の詳細

### 1. 返信機能

```typescript
// 返信作成
const createReply = async (parentId: string) => {
  const { data, error } = await supabase
    .from('notes')
    .insert({
      content: '',
      reply_to_id: parentId,
      user_id: user.id
    })
    .select()
    .single();
  
  if (error) throw error;
  router.push(`/notes/${data.id}`);
};

// 返信元を表示
const ReplyIndicator = ({ replyToId }: { replyToId: string }) => {
  const { data: parent } = useQuery({
    queryKey: ['note', replyToId],
    queryFn: async () => {
      const { data } = await supabase
        .from('notes')
        .select('*')
        .eq('id', replyToId)
        .single();
      return data;
    }
  });
  
  if (!parent || parent.deleted_at) {
    return <div className="text-gray-400">削除されたノートへの返信</div>;
  }
  
  const title = extractTitle(parent.content) || 'メモ';
  return (
    <div className="text-sm text-blue-600 mb-2">
      💬 <Link href={`/notes/${parent.id}`}>{title}</Link> への返信
    </div>
  );
};
```

### 2. 引用機能

```typescript
// 引用作成
const createRepost = async (originalId: string) => {
  const { data, error } = await supabase
    .from('notes')
    .insert({
      content: '',
      repost_of_id: originalId,
      user_id: user.id
    })
    .select()
    .single();
  
  if (error) throw error;
  router.push(`/notes/${data.id}`);
};

// 引用元を表示
const RepostIndicator = ({ repostOfId }: { repostOfId: string }) => {
  const { data: original } = useQuery({
    queryKey: ['note', repostOfId],
    queryFn: async () => {
      const { data } = await supabase
        .from('notes')
        .select('*')
        .eq('id', repostOfId)
        .single();
      return data;
    }
  });
  
  if (!original || original.deleted_at) {
    return <div className="text-gray-400">削除されたノート</div>;
  }
  
  return (
    <div className="border-l-4 border-blue-500 pl-4 my-4 bg-gray-50 p-3 rounded">
      <div className="text-sm text-gray-600 mb-1">🔁 引用</div>
      <NoteCard note={original} compact />
    </div>
  );
};
```

### 3. 検索機能

```typescript
// 全文検索
const searchNotes = async (query: string) => {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .textSearch('content', query)
    .eq('deleted_at', null)
    .order('created_at', { ascending: false });
  
  return data;
};

// タグ検索
const searchByTag = async (tag: string) => {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .ilike('content', `%#${tag}%`)
    .eq('deleted_at', null)
    .order('created_at', { ascending: false });
  
  return data;
};

// タイトル検索
const searchByTitle = async (query: string) => {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .ilike('title_extracted', `%${query}%`)
    .eq('deleted_at', null)
    .order('created_at', { ascending: false });
  
  return data;
};
```

### 4. 画像アップロード

```typescript
// 画像アップロード
const uploadImage = async (file: File) => {
  const userId = user.id;
  const fileName = `${Date.now()}-${file.name}`;
  const filePath = `${userId}/${fileName}`;
  
  const { data, error } = await supabase.storage
    .from('note-images')
    .upload(filePath, file);
  
  if (error) throw error;
  
  // 公開URLを取得
  const { data: { publicUrl } } = supabase.storage
    .from('note-images')
    .getPublicUrl(filePath);
  
  return publicUrl;
};

// TipTapエディタに統合
const editor = useEditor({
  extensions: [
    StarterKit,
    Image.configure({
      HTMLAttributes: {
        class: 'max-w-full h-auto rounded',
      },
    }),
  ],
  content: initialContent,
});

// 画像追加ボタン
const handleImageUpload = async (file: File) => {
  const url = await uploadImage(file);
  editor?.commands.setImage({ src: url });
};
```

**Storage RLS設定:**

```sql
-- 画像アップロード用バケット作成
INSERT INTO storage.buckets (id, name, public)
VALUES ('note-images', 'note-images', true);

-- アップロード権限（自分のフォルダのみ）
CREATE POLICY "users_upload_own_images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'note-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- 閲覧権限（すべての画像）
CREATE POLICY "anyone_view_images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'note-images');

-- 削除権限（自分の画像のみ）
CREATE POLICY "users_delete_own_images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'note-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );
```

### 5. 論理削除

```typescript
// 削除
const deleteNote = async (id: string) => {
  const { error } = await supabase
    .from('notes')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);
  
  if (error) throw error;
};

// 復元（オプション）
const restoreNote = async (id: string) => {
  const { error } = await supabase
    .from('notes')
    .update({ deleted_at: null })
    .eq('id', id);
  
  if (error) throw error;
};

// ゴミ箱表示（設定画面）
const TrashView = () => {
  const { data: deletedNotes } = useQuery({
    queryKey: ['deletedNotes'],
    queryFn: async () => {
      // RLSをバイパスするため、service_roleキーを使う
      // または、専用のRLSポリシーを追加
      const { data } = await supabase
        .from('notes')
        .select('*')
        .not('deleted_at', 'is', null)
        .order('deleted_at', { ascending: false });
      return data;
    }
  });
  
  // ...表示
};
```

### 6. 競合検知

```typescript
// ノート編集コンポーネント
const NoteEditor = ({ noteId }: { noteId: string }) => {
  const [content, setContent] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<Date>(new Date());
  const [showConflict, setShowConflict] = useState(false);
  const [serverContent, setServerContent] = useState('');
  
  // 保存処理
  const saveNote = async () => {
    // サーバーの最新データを取得
    const { data: current } = await supabase
      .from('notes')
      .select('updated_at, content')
      .eq('id', noteId)
      .single();
    
    // 競合チェック
    if (new Date(current.updated_at) > lastSavedAt) {
      setServerContent(current.content);
      setShowConflict(true);
      return;
    }
    
    // 保存
    const { error } = await supabase
      .from('notes')
      .update({ content })
      .eq('id', noteId);
    
    if (!error) {
      setLastSavedAt(new Date());
    }
  };
  
  // 自動保存（5分ごと）
  useEffect(() => {
    const interval = setInterval(() => {
      if (content) saveNote();
    }, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [content]);
  
  // Cmd+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        saveNote();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [content]);
  
  return (
    <>
      <TipTapEditor
        content={content}
        onChange={setContent}
      />
      
      {showConflict && (
        <ConflictModal
          localContent={content}
          serverContent={serverContent}
          onOverwrite={async () => {
            await supabase
              .from('notes')
              .update({ content })
              .eq('id', noteId);
            setLastSavedAt(new Date());
            setShowConflict(false);
          }}
          onUseServer={() => {
            setContent(serverContent);
            setLastSavedAt(new Date());
            setShowConflict(false);
          }}
          onCancel={() => setShowConflict(false)}
        />
      )}
    </>
  );
};
```

### 7. GitHub風アクティビティビュー

```typescript
import ActivityCalendar from 'react-activity-calendar';

const ActivityView = () => {
  const { data: activityData } = useQuery({
    queryKey: ['activity'],
    queryFn: async () => {
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      
      // 削除済みも含めて取得（created_atベース）
      const { data } = await supabase
        .from('notes')
        .select('created_at')
        .gte('created_at', oneYearAgo.toISOString());
      
      // 日付ごとに集計
      const countByDate = data.reduce((acc, note) => {
        const date = note.created_at.split('T')[0];
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      // react-activity-calendar形式に変換
      return Object.entries(countByDate).map(([date, count]) => ({
        date,
        count,
        level: Math.min(4, Math.floor(count / 2)) // 0-4のレベル
      }));
    }
  });
  
  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-4">アクティビティ</h2>
      <ActivityCalendar
        data={activityData || []}
        theme={{
          light: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
          dark: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'],
        }}
      />
    </div>
  );
};
```

---

## 🔒 セキュリティ

### Row Level Security (RLS)

- すべてのテーブルでRLS有効化
- `auth.uid()` でユーザー分離
- フロントエンドから直接DBアクセス可能

### XSS対策

- TipTapのサニタイゼーション機能を利用
- DOMPurifyでMarkdownレンダリング時にサニタイズ

```typescript
import DOMPurify from 'dompurify';
import { marked } from 'marked';

const renderMarkdown = (content: string) => {
  const html = marked(content);
  return DOMPurify.sanitize(html);
};
```

### CSRF対策

- Supabaseの認証トークンを使用（自動対応）

---

## 🚀 開発ロードマップ

### Phase 1: 最小構成（2週間）

- [ ] Supabase セルフホスト環境構築
- [ ] 認証機能（メール/パスワード）
- [ ] ノートCRUD
- [ ] Markdownエディタ（TipTap）
- [ ] タイムライン表示
- [ ] title_extractedによる表示分岐

### Phase 2: リンク機能（1週間）

- [ ] 返信機能（reply_to_id）
- [ ] 引用機能（repost_of_id）
- [ ] 返信元・引用元の表示
- [ ] 論理削除

### Phase 3: 検索と振り返り（1週間）

- [ ] 全文検索
- [ ] タグ検索
- [ ] タイトル検索
- [ ] アクティビティビュー（草）

### Phase 4: 画像と同期（1週間）

- [ ] 画像アップロード（Supabase Storage）
- [ ] 保存時同期
- [ ] 競合検知・警告
- [ ] 自動保存（オプション）

### Phase 5: Import/Export（1週間）

- [ ] Markdown Export
- [ ] Markdown Import
- [ ] ゴミ箱機能

### Phase 6: 磨き込み

- [ ] パフォーマンスチューニング
- [ ] PWA対応
- [ ] モバイル最適化
- [ ] バグ修正
- [ ] ドキュメント整備

---

## 📦 リポジトリ構成

```
simple-link/
├── frontend/              # Next.js
│   ├── app/
│   │   ├── page.tsx      # タイムライン
│   │   ├── notes/
│   │   │   └── [id]/
│   │   │       └── page.tsx  # ノート編集
│   │   ├── activity/
│   │   │   └── page.tsx  # アクティビティ
│   │   ├── search/
│   │   │   └── page.tsx  # 検索
│   │   └── settings/
│   │       └── page.tsx  # 設定
│   ├── components/
│   │   ├── NoteCard.tsx
│   │   ├── MemoCard.tsx
│   │   ├── TipTapEditor.tsx
│   │   ├── ReplyIndicator.tsx
│   │   ├── RepostIndicator.tsx
│   │   └── ConflictModal.tsx
│   ├── lib/
│   │   ├── supabase.ts
│   │   ├── utils.ts
│   │   └── queries.ts
│   └── package.json
├── supabase/             # Supabase設定
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   ├── seed.sql
│   └── config.toml
├── docker/               # Supabase Docker Compose
│   ├── docker-compose.yml
│   └── .env.example
└── README.md
```

---

## 📚 重要な参考リソース

### Supabase

- [Self-Hosting Guide](https://supabase.com/docs/guides/self-hosting/docker)
- [Next.js Quickstart](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Storage](https://supabase.com/docs/guides/storage)

### Next.js

- [App Router](https://nextjs.org/docs/app)
- [Server Components](https://nextjs.org/docs/app/building-your-application/rendering/server-components)

### TipTap

- [Introduction](https://tiptap.dev/docs/editor/introduction)
- [Examples](https://tiptap.dev/examples/default)

### UI

- [shadcn/ui](https://ui.shadcn.com/)
- [react-activity-calendar](https://github.com/grubersjoe/react-activity-calendar)
