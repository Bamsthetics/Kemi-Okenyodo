import React, { useEffect, useRef, useState } from 'react';
import {
  EditorContent,
  NodeViewProps,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditor,
} from '@tiptap/react';
import { Node, mergeAttributes } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import LinkExtension from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import {
  Bold,
  Check,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Quote,
  Redo2,
  Undo2,
  Unlink,
  X,
} from 'lucide-react';
import { ensureEditorHtml, isSafeHref, isSafeImageSrc } from '../utils/contentFormat';

// ===========================================================================
// Custom TipTap Node: Editorial Image with Editable Caption & Hover Remove
// ===========================================================================
const EditorialImageNodeView: React.FC<NodeViewProps> = ({
  node,
  updateAttributes,
  deleteNode,
  selected,
}) => {
  const src = String(node.attrs.src || '');
  const caption = String(node.attrs.caption || '');

  return (
    <NodeViewWrapper
      as="figure"
      className={`my-6 group select-none ${
        selected ? 'ring-2 ring-[#B55D35] ring-offset-2 ring-offset-[#F7F4EE] rounded-lg' : ''
      }`}
    >
      <div className="relative rounded-lg overflow-hidden border border-ochre/35 bg-[#EFECE6]">
        <img
          src={src}
          alt={caption || 'Article image'}
          draggable={false}
          className="w-full h-auto max-h-[460px] object-cover block"
        />

        <button
          type="button"
          onClick={() => deleteNode()}
          title="Remove image"
          aria-label="Remove image"
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[#17332A]/90 hover:bg-[#B55D35] text-[#F7F4EE] flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <figcaption className="mt-2" contentEditable={false}>
        <input
          type="text"
          value={caption}
          onChange={(e) => updateAttributes({ caption: e.target.value })}
          onKeyDown={(e) => e.stopPropagation()}
          placeholder="Add an optional image caption…"
          aria-label="Image caption"
          className="w-full text-center text-xs font-sans text-slate-warm bg-transparent border-b border-transparent hover:border-ochre/40 focus:border-[#17332A] focus:outline-none py-1 px-2 transition-colors placeholder:text-slate-warm/60"
        />
      </figcaption>
    </NodeViewWrapper>
  );
};

const EditorialImage = Node.create({
  name: 'editorialImage',
  group: 'block',
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      src: {
        default: '',
      },
      caption: {
        default: '',
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'figure[data-editorial-image]',
        getAttrs: (element) => {
          if (!(element instanceof HTMLElement)) return false;
          const img = element.querySelector('img');
          const figcaption = element.querySelector('figcaption');
          const src = img?.getAttribute('src')?.trim() || '';
          if (!src || !isSafeImageSrc(src)) return false;
          const caption =
            figcaption?.textContent?.trim() || img?.getAttribute('alt')?.trim() || '';
          return { src, caption };
        },
      },
      {
        tag: 'img[src]',
        getAttrs: (element) => {
          if (!(element instanceof HTMLElement)) return false;
          const src = element.getAttribute('src')?.trim() || '';
          if (!src || !isSafeImageSrc(src)) return false;
          const caption = element.getAttribute('alt')?.trim() || '';
          return { src, caption };
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const src = String(HTMLAttributes.src || '').trim();
    const caption = String(HTMLAttributes.caption || '').trim();
    const imgAttrs = mergeAttributes({ src, alt: caption });

    if (caption) {
      return [
        'figure',
        { 'data-editorial-image': 'true' },
        ['img', imgAttrs],
        ['figcaption', {}, caption],
      ];
    }

    return ['figure', { 'data-editorial-image': 'true' }, ['img', imgAttrs]];
  },

  addNodeView() {
    return ReactNodeViewRenderer(EditorialImageNodeView);
  },
});

// ===========================================================================
// Visual WYSIWYG RichTextEditor Component
// ===========================================================================
interface RichTextEditorProps {
  editorKey: string;
  value: string;
  onChange: (html: string) => void;
  onUploadImage: (file: File) => Promise<string | null>;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  editorKey,
  value,
  onChange,
  onUploadImage,
}) => {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const lastEmittedHtmlRef = useRef<string>('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false);
  const [linkUrlInput, setLinkUrlInput] = useState('');

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3],
        },
        link: false,
      }),
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          target: '_blank',
          rel: 'noopener noreferrer',
        },
      }),
      Placeholder.configure({
        placeholder:
          'Write your article or publication content here. Use the toolbar above to add headings, pull quotes, lists, or inline images…',
      }),
      EditorialImage,
    ],
    content: ensureEditorHtml(value),
    editorProps: {
      attributes: {
        class: [
          'min-h-[380px] px-5 sm:px-7 py-5 bg-[#FDFBF7] text-charcoal font-sans text-[15px] sm:text-base leading-[1.8] focus:outline-none',
          // Headings
          '[&_h2]:font-serif [&_h2]:text-2xl [&_h2]:sm:text-[1.75rem] [&_h2]:font-semibold [&_h2]:text-[#17332A] [&_h2]:leading-snug [&_h2]:mt-7 [&_h2]:mb-3 [&_h2:first-child]:mt-0',
          '[&_h3]:font-serif [&_h3]:text-xl [&_h3]:sm:text-2xl [&_h3]:font-semibold [&_h3]:text-[#17332A] [&_h3]:leading-snug [&_h3]:mt-5 [&_h3]:mb-2',
          // Paragraphs
          '[&_p]:my-3 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0',
          // Strong & Links
          '[&_strong]:font-semibold [&_strong]:text-[#17332A]',
          '[&_a]:text-[#B55D35] [&_a]:underline [&_a]:underline-offset-4 [&_a]:decoration-[#C58B64] [&_a]:font-medium',
          // Lists
          '[&_ul]:my-4 [&_ul]:pl-6 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul_li::marker]:text-[#B55D35]',
          '[&_ol]:my-4 [&_ol]:pl-6 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol_li::marker]:text-[#17332A] [&_ol_li::marker]:font-semibold',
          // Editorial Pull Quotes (Blockquotes)
          '[&_blockquote]:my-6 [&_blockquote]:py-4 [&_blockquote]:px-5 [&_blockquote]:sm:px-6 [&_blockquote]:bg-[#EFECE6]/75 [&_blockquote]:border [&_blockquote]:border-ochre/30 [&_blockquote]:border-l-4 [&_blockquote]:border-l-[#B55D35] [&_blockquote]:rounded-r-lg [&_blockquote]:font-serif [&_blockquote]:italic [&_blockquote]:text-xl [&_blockquote]:text-[#17332A] [&_blockquote]:leading-snug',
          // Placeholder
          '[&_.is-editor-empty:first-child::before]:content-[attr(data-placeholder)] [&_.is-editor-empty:first-child::before]:text-slate-warm/65 [&_.is-editor-empty:first-child::before]:float-left [&_.is-editor-empty:first-child::before]:h-0 [&_.is-editor-empty:first-child::before]:pointer-events-none',
        ].join(' '),
      },
    },
    onUpdate: ({ editor: instance }) => {
      const html = instance.getHTML();
      lastEmittedHtmlRef.current = html;
      onChange(html);
    },
  });

  // Sync editor content only when switching to a different publication draft
  useEffect(() => {
    if (!editor) return;
    const normalized = ensureEditorHtml(value);
    if (normalized !== lastEmittedHtmlRef.current && normalized !== editor.getHTML()) {
      editor.commands.setContent(normalized, { emitUpdate: false });
      lastEmittedHtmlRef.current = editor.getHTML();
    }
    setLinkPopoverOpen(false);
  }, [editor, editorKey]);

  const handleFileChange = async (file: File | undefined) => {
    if (!file || !editor) return;
    setUploadingImage(true);
    try {
      const uploadedUrl = await onUploadImage(file);
      if (uploadedUrl && isSafeImageSrc(uploadedUrl)) {
        editor
          .chain()
          .focus()
          .insertContent([
            {
              type: 'editorialImage',
              attrs: {
                src: uploadedUrl,
                caption: '',
              },
            },
            { type: 'paragraph' },
          ])
          .run();
      }
    } finally {
      setUploadingImage(false);
      if (imageInputRef.current) {
        imageInputRef.current.value = '';
      }
    }
  };

  const handleOpenLinkBar = () => {
    if (!editor) return;
    const currentHref = editor.getAttributes('link').href || '';
    setLinkUrlInput(currentHref);
    setLinkPopoverOpen((prev) => !prev);
  };

  const handleApplyLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    const trimmed = linkUrlInput.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      setLinkPopoverOpen(false);
      return;
    }
    const normalized = /^https?:\/\/|^mailto:|^\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    if (!isSafeHref(normalized)) return;

    if (editor.state.selection.empty) {
      editor
        .chain()
        .focus()
        .insertContent(`<a href="${normalized}" target="_blank" rel="noopener noreferrer">${normalized}</a>`)
        .run();
    } else {
      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({ href: normalized })
        .run();
    }
    setLinkPopoverOpen(false);
  };

  const handleInsertPullQuote = () => {
    if (!editor) return;
    if (editor.isActive('blockquote')) {
      editor.chain().focus().toggleBlockquote().run();
      return;
    }
    const hasSelection = !editor.state.selection.empty;
    if (hasSelection) {
      editor.chain().focus().toggleBlockquote().run();
    } else {
      editor
        .chain()
        .focus()
        .toggleBlockquote()
        .run();
    }
  };

  const toolbarBtnClass = (active: boolean) =>
    `p-1.5 rounded transition-colors cursor-pointer ${
      active
        ? 'bg-[#17332A] text-[#F7F4EE]'
        : 'text-[#17332A] hover:bg-[#17332A]/10'
    }`;

  return (
    <div className="bg-paper border border-[#17332A]/12 rounded-xl overflow-hidden">
      {/* Visual Formatting Toolbar */}
      <div className="bg-[#EFECE6] border-b border-[#17332A]/12 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleBold().run()}
            title="Bold"
            aria-label="Bold"
            className={toolbarBtnClass(Boolean(editor?.isActive('bold')))}
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            title="Italic"
            aria-label="Italic"
            className={toolbarBtnClass(Boolean(editor?.isActive('italic')))}
          >
            <Italic className="w-4 h-4" />
          </button>

          <span className="w-px h-4 bg-[#17332A]/15 mx-1" />

          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
            title="Section Heading (H2)"
            aria-label="Section Heading"
            className={toolbarBtnClass(Boolean(editor?.isActive('heading', { level: 2 })))}
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
            title="Subsection Heading (H3)"
            aria-label="Subsection Heading"
            className={toolbarBtnClass(Boolean(editor?.isActive('heading', { level: 3 })))}
          >
            <Heading3 className="w-4 h-4" />
          </button>

          <span className="w-px h-4 bg-[#17332A]/15 mx-1" />

          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
            title="Bulleted List"
            aria-label="Bulleted List"
            className={toolbarBtnClass(Boolean(editor?.isActive('bulletList')))}
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
            title="Numbered List"
            aria-label="Numbered List"
            className={toolbarBtnClass(Boolean(editor?.isActive('orderedList')))}
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleOpenLinkBar}
            title="Add or Edit Link"
            aria-label="Link"
            className={toolbarBtnClass(Boolean(editor?.isActive('link')) || linkPopoverOpen)}
          >
            <Link2 className="w-4 h-4" />
          </button>

          <span className="w-px h-4 bg-[#17332A]/15 mx-1" />

          <button
            type="button"
            onClick={handleInsertPullQuote}
            title="Insert or toggle an editorial Pull Quote"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer ${
              editor?.isActive('blockquote')
                ? 'bg-[#B55D35] border-[#B55D35] text-[#F7F4EE]'
                : 'bg-[#F7F4EE] border-[#17332A]/15 hover:border-[#B55D35] text-[#17332A]'
            }`}
          >
            <Quote
              className={`w-3.5 h-3.5 ${
                editor?.isActive('blockquote') ? 'text-[#F7F4EE]' : 'text-[#B55D35]'
              }`}
            />
            <span>Pull Quote</span>
          </button>

          <button
            type="button"
            disabled={uploadingImage}
            onClick={() => imageInputRef.current?.click()}
            title="Upload and insert an inline image"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#F7F4EE] border border-[#17332A]/15 hover:border-[#17332A] text-[11px] font-semibold text-[#17332A] transition-colors cursor-pointer disabled:opacity-50"
          >
            {uploadingImage ? (
              <Loader2 className="w-3.5 h-3.5 text-[#B55D35] animate-spin" />
            ) : (
              <ImagePlus className="w-3.5 h-3.5 text-[#17332A]" />
            )}
            <span>{uploadingImage ? 'Uploading…' : 'Insert Image'}</span>
          </button>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => void handleFileChange(e.target.files?.[0])}
          />
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => editor?.chain().focus().undo().run()}
            disabled={!editor?.can().undo()}
            title="Undo"
            aria-label="Undo"
            className="p-1.5 rounded text-[#17332A] hover:bg-[#17332A]/10 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => editor?.chain().focus().redo().run()}
            disabled={!editor?.can().redo()}
            title="Redo"
            aria-label="Redo"
            className="p-1.5 rounded text-[#17332A] hover:bg-[#17332A]/10 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inline Link Input Drawer */}
      {linkPopoverOpen && (
        <form
          onSubmit={handleApplyLink}
          className="px-4 py-2.5 bg-[#F7F4EE] border-b border-[#17332A]/12 flex flex-wrap items-center gap-2"
        >
          <input
            type="url"
            value={linkUrlInput}
            onChange={(e) => setLinkUrlInput(e.target.value)}
            placeholder="https://example.org/resource"
            autoFocus
            className="flex-1 min-w-[200px] px-3 py-1.5 bg-paper border border-[#17332A]/20 rounded-md text-xs text-[#17332A] focus:outline-none focus:border-[#17332A]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#17332A] text-[#F7F4EE] text-xs font-semibold hover:bg-forest-hover cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            Apply
          </button>
          {editor?.isActive('link') && (
            <button
              type="button"
              onClick={() => {
                editor.chain().focus().extendMarkRange('link').unsetLink().run();
                setLinkPopoverOpen(false);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#B55D35]/35 text-[#B55D35] text-xs font-semibold hover:bg-[#B55D35]/10 cursor-pointer"
            >
              <Unlink className="w-3.5 h-3.5" />
              Remove
            </button>
          )}
          <button
            type="button"
            onClick={() => setLinkPopoverOpen(false)}
            aria-label="Close link bar"
            className="p-1.5 text-[#5C5852] hover:text-[#17332A] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </form>
      )}

      {/* Visual WYSIWYG Document Canvas */}
      <EditorContent editor={editor} />
    </div>
  );
};
