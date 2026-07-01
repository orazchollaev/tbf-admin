<script setup lang="ts">
import { watch, onBeforeUnmount, computed } from "vue";
import { useEditor, EditorContent } from "@tiptap/vue-3";
import { StarterKit } from "@tiptap/starter-kit";
import { Underline } from "@tiptap/extension-underline";
import { Link } from "@tiptap/extension-link";
import { Image } from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { TextAlign } from "@tiptap/extension-text-align";
import { Highlight } from "@tiptap/extension-highlight";

withDefaults(defineProps<{ label?: string }>(), {});

const model = defineModel<string>({ default: "" });

const editor = useEditor({
  content: model.value,
  extensions: [
    StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
    Underline,
    Highlight.configure({ multicolor: false }),
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    Link.configure({ openOnClick: false, autolink: true }),
    Image.configure({ allowBase64: true }),
    Table.configure({ resizable: true }),
    TableRow,
    TableHeader,
    TableCell,
  ],
  onUpdate: ({ editor }) => {
    model.value = editor.getHTML();
  },
});

watch(
  () => model.value,
  (val) => {
    if (editor.value && editor.value.getHTML() !== val) {
      editor.value.commands.setContent(val, { emitUpdate: false });
    }
  },
);

onBeforeUnmount(() => editor.value?.destroy());

function isActive(
  name: string | Record<string, unknown>,
  attrs?: Record<string, unknown>,
): boolean {
  if (typeof name === "string") {
    return editor.value?.isActive(name, attrs) ?? false;
  }
  return editor.value?.isActive(name) ?? false;
}

const canUndo = computed(() => editor.value?.can().undo() ?? false);
const canRedo = computed(() => editor.value?.can().redo() ?? false);
const inTable = computed(() => editor.value?.isActive("table") ?? false);

// ----- komutlar
function toggleBold() {
  editor.value?.chain().focus().toggleBold().run();
}
function toggleItalic() {
  editor.value?.chain().focus().toggleItalic().run();
}
function toggleUnderline() {
  editor.value?.chain().focus().toggleUnderline().run();
}
function toggleStrike() {
  editor.value?.chain().focus().toggleStrike().run();
}
function toggleHighlight() {
  editor.value?.chain().focus().toggleHighlight().run();
}
function toggleCode() {
  editor.value?.chain().focus().toggleCode().run();
}
function setHeading(level: 1 | 2 | 3) {
  editor.value?.chain().focus().toggleHeading({ level }).run();
}
function setParagraph() {
  editor.value?.chain().focus().setParagraph().run();
}
function setAlign(align: "left" | "center" | "right" | "justify") {
  editor.value?.chain().focus().setTextAlign(align).run();
}
function toggleBulletList() {
  editor.value?.chain().focus().toggleBulletList().run();
}
function toggleOrderedList() {
  editor.value?.chain().focus().toggleOrderedList().run();
}
function toggleBlockquote() {
  editor.value?.chain().focus().toggleBlockquote().run();
}
function toggleCodeBlock() {
  editor.value?.chain().focus().toggleCodeBlock().run();
}
function setHr() {
  editor.value?.chain().focus().setHorizontalRule().run();
}
function clearFormat() {
  editor.value?.chain().focus().unsetAllMarks().clearNodes().run();
}
function undo() {
  editor.value?.chain().focus().undo().run();
}
function redo() {
  editor.value?.chain().focus().redo().run();
}

function setLink() {
  if (!editor.value) return;
  const prev = editor.value.getAttributes("link").href as string | undefined;
  const url = window.prompt("Ссылка (URL):", prev ?? "https://");
  if (url === null) return;
  if (url.trim() === "") {
    editor.value.chain().focus().extendMarkRange("link").unsetLink().run();
    return;
  }
  editor.value
    .chain()
    .focus()
    .extendMarkRange("link")
    .setLink({ href: url.trim() })
    .run();
}
function unsetLink() {
  editor.value?.chain().focus().extendMarkRange("link").unsetLink().run();
}

function addImage() {
  if (!editor.value) return;
  const url = window.prompt("Ссылка на изображение (URL):", "https://");
  if (url === null || url.trim() === "") return;
  editor.value.chain().focus().setImage({ src: url.trim() }).run();
}

// ----- tablo
function insertTable() {
  editor.value
    ?.chain()
    .focus()
    .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
    .run();
}
function addColumnAfter() {
  editor.value?.chain().focus().addColumnAfter().run();
}
function addRowAfter() {
  editor.value?.chain().focus().addRowAfter().run();
}
function deleteColumn() {
  editor.value?.chain().focus().deleteColumn().run();
}
function deleteRow() {
  editor.value?.chain().focus().deleteRow().run();
}
function deleteTable() {
  editor.value?.chain().focus().deleteTable().run();
}
</script>

<template>
  <div class="tte">
    <label v-if="label" class="tte__label">{{ label }}</label>

    <div class="tte__toolbar">
      <!-- Blok tipi -->
      <div class="tte__group">
        <button
          type="button"
          class="tte__btn"
          :class="{ active: isActive('paragraph') }"
          title="Обычный текст"
          @click="setParagraph"
        >
          <i class="pi pi-align-left" />
        </button>
        <button
          type="button"
          class="tte__btn tte__btn--text"
          :class="{ active: isActive('heading', { level: 1 }) }"
          title="Заголовок 1"
          @click="setHeading(1)"
        >
          H1
        </button>
        <button
          type="button"
          class="tte__btn tte__btn--text"
          :class="{ active: isActive('heading', { level: 2 }) }"
          title="Заголовок 2"
          @click="setHeading(2)"
        >
          H2
        </button>
        <button
          type="button"
          class="tte__btn tte__btn--text"
          :class="{ active: isActive('heading', { level: 3 }) }"
          title="Заголовок 3"
          @click="setHeading(3)"
        >
          H3
        </button>
      </div>

      <span class="tte__sep" />

      <!-- Satır içi biçim -->
      <div class="tte__group">
        <button
          type="button"
          class="tte__btn"
          :class="{ active: isActive('bold') }"
          title="Жирный (Ctrl+B)"
          @click="toggleBold"
        >
          <i class="pi pi-bold" />
        </button>
        <button
          type="button"
          class="tte__btn"
          :class="{ active: isActive('italic') }"
          title="Курсив (Ctrl+I)"
          @click="toggleItalic"
        >
          <i class="pi pi-italic" />
        </button>
        <button
          type="button"
          class="tte__btn"
          :class="{ active: isActive('underline') }"
          title="Подчёркнутый (Ctrl+U)"
          @click="toggleUnderline"
        >
          <i class="pi pi-underline" />
        </button>
        <button
          type="button"
          class="tte__btn tte__btn--text tte__btn--strike"
          :class="{ active: isActive('strike') }"
          title="Зачёркнутый"
          @click="toggleStrike"
        >
          S
        </button>
        <button
          type="button"
          class="tte__btn"
          :class="{ active: isActive('highlight') }"
          title="Выделение цветом"
          @click="toggleHighlight"
        >
          <i class="pi pi-pencil" />
        </button>
        <button
          type="button"
          class="tte__btn"
          :class="{ active: isActive('code') }"
          title="Моноширинный код"
          @click="toggleCode"
        >
          <i class="pi pi-hashtag" />
        </button>
      </div>

      <span class="tte__sep" />

      <!-- Hizalama -->
      <div class="tte__group">
        <button
          type="button"
          class="tte__btn"
          :class="{ active: isActive({ textAlign: 'left' }) }"
          title="По левому краю"
          @click="setAlign('left')"
        >
          <i class="pi pi-align-left" />
        </button>
        <button
          type="button"
          class="tte__btn"
          :class="{ active: isActive({ textAlign: 'center' }) }"
          title="По центру"
          @click="setAlign('center')"
        >
          <i class="pi pi-align-center" />
        </button>
        <button
          type="button"
          class="tte__btn"
          :class="{ active: isActive({ textAlign: 'right' }) }"
          title="По правому краю"
          @click="setAlign('right')"
        >
          <i class="pi pi-align-right" />
        </button>
        <button
          type="button"
          class="tte__btn"
          :class="{ active: isActive({ textAlign: 'justify' }) }"
          title="По ширине"
          @click="setAlign('justify')"
        >
          <i class="pi pi-align-justify" />
        </button>
      </div>

      <span class="tte__sep" />

      <!-- Listeler / bloklar -->
      <div class="tte__group">
        <button
          type="button"
          class="tte__btn"
          :class="{ active: isActive('bulletList') }"
          title="Маркированный список"
          @click="toggleBulletList"
        >
          <i class="pi pi-list" />
        </button>
        <button
          type="button"
          class="tte__btn"
          :class="{ active: isActive('orderedList') }"
          title="Нумерованный список"
          @click="toggleOrderedList"
        >
          <i class="pi pi-sort-numeric-down" />
        </button>
        <button
          type="button"
          class="tte__btn"
          :class="{ active: isActive('blockquote') }"
          title="Цитата"
          @click="toggleBlockquote"
        >
          <i class="pi pi-comment" />
        </button>
        <button
          type="button"
          class="tte__btn"
          :class="{ active: isActive('codeBlock') }"
          title="Блок кода"
          @click="toggleCodeBlock"
        >
          <i class="pi pi-code" />
        </button>
        <button
          type="button"
          class="tte__btn"
          title="Горизонтальная линия"
          @click="setHr"
        >
          <i class="pi pi-minus" />
        </button>
      </div>

      <span class="tte__sep" />

      <!-- Вставка -->
      <div class="tte__group">
        <button
          type="button"
          class="tte__btn"
          :class="{ active: isActive('link') }"
          title="Ссылка"
          @click="setLink"
        >
          <i class="pi pi-link" />
        </button>
        <button
          v-if="isActive('link')"
          type="button"
          class="tte__btn"
          title="Убрать ссылку"
          @click="unsetLink"
        >
          <i class="pi pi-times" />
        </button>
        <button
          type="button"
          class="tte__btn"
          title="Изображение по ссылке"
          @click="addImage"
        >
          <i class="pi pi-image" />
        </button>
        <button
          type="button"
          class="tte__btn"
          title="Вставить таблицу"
          @click="insertTable"
        >
          <i class="pi pi-table" />
        </button>
      </div>

      <span class="tte__spacer" />

      <!-- История + очистка -->
      <div class="tte__group">
        <button
          type="button"
          class="tte__btn"
          title="Очистить форматирование"
          @click="clearFormat"
        >
          <i class="pi pi-eraser" />
        </button>
        <button
          type="button"
          class="tte__btn"
          :disabled="!canUndo"
          title="Отменить (Ctrl+Z)"
          @click="undo"
        >
          <i class="pi pi-undo" />
        </button>
        <button
          type="button"
          class="tte__btn"
          :disabled="!canRedo"
          title="Повторить (Ctrl+Y)"
          @click="redo"
        >
          <i class="pi pi-refresh" />
        </button>
      </div>
    </div>

    <!-- Tablo işlemleri çubuğu (sadece tablo içindeyken) -->
    <div v-if="inTable" class="tte__table-bar">
      <span class="tte__table-label"><i class="pi pi-table" /> Таблица:</span>
      <button type="button" class="tte__chip" @click="addColumnAfter">
        + столбец
      </button>
      <button type="button" class="tte__chip" @click="addRowAfter">
        + строка
      </button>
      <button
        type="button"
        class="tte__chip tte__chip--danger"
        @click="deleteColumn"
      >
        − столбец
      </button>
      <button
        type="button"
        class="tte__chip tte__chip--danger"
        @click="deleteRow"
      >
        − строка
      </button>
      <button
        type="button"
        class="tte__chip tte__chip--danger"
        @click="deleteTable"
      >
        Удалить таблицу
      </button>
    </div>

    <div class="tte__content">
      <EditorContent :editor="editor" />
    </div>
  </div>
</template>

<style scoped lang="scss">
@use "@/assets/styles/variables" as *;

.tte {
  display: flex;
  flex-direction: column;
  gap: $space-xs;

  &__label {
    font-size: 13px;
    font-weight: 500;
  }

  &__toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
    padding: 6px 8px;
    background: $color-bg;
    border: 1px solid $color-border;
    border-bottom: none;
    border-radius: $radius-sm $radius-sm 0 0;
    position: sticky;
    top: 0;
    z-index: 2;
  }

  &__group {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  &__sep {
    width: 1px;
    height: 20px;
    background: $color-border;
    margin: 0 2px;
    flex-shrink: 0;
  }

  &__spacer {
    flex: 1;
  }

  &__table-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding: 6px 8px;
    background: rgba($color-primary, 0.06);
    border: 1px solid $color-border;
    border-bottom: none;
    font-size: 12px;
  }

  &__table-label {
    font-weight: 600;
    color: $color-primary;
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }

  &__chip {
    border: 1px solid $color-border;
    background: $color-surface;
    border-radius: 6px;
    padding: 3px 10px;
    font-size: 12px;
    cursor: pointer;
    color: $color-text;
    transition: background 0.15s;

    &:hover {
      background: $color-bg;
    }

    &--danger {
      color: $color-danger;
      border-color: rgba($color-danger, 0.4);
    }
  }

  &__content {
    border: 1px solid $color-border;
    border-radius: 0 0 $radius-sm $radius-sm;
    min-height: 260px;
    cursor: text;

    :deep(.tiptap) {
      outline: none;
      padding: $space-md;
      min-height: 260px;
      line-height: 1.6;
      font-size: 14px;
      color: $color-text;

      > * + * {
        margin-top: 0.55em;
      }

      h1 {
        font-size: 1.6em;
        font-weight: 700;
      }
      h2 {
        font-size: 1.35em;
        font-weight: 700;
      }
      h3 {
        font-size: 1.15em;
        font-weight: 600;
      }
      ul,
      ol {
        padding-left: 1.4em;
      }
      blockquote {
        border-left: 3px solid $color-primary;
        padding-left: $space-md;
        color: $color-text-muted;
        font-style: italic;
      }
      mark {
        background: #fde68a;
        border-radius: 2px;
        padding: 0 2px;
      }
      code {
        background: $color-bg;
        border: 1px solid $color-border;
        border-radius: 4px;
        padding: 1px 5px;
        font-size: 0.9em;
        font-family: monospace;
      }
      pre {
        background: #1e293b;
        color: #e2e8f0;
        border-radius: $radius-sm;
        padding: $space-md;
        overflow-x: auto;

        code {
          background: none;
          border: none;
          color: inherit;
          padding: 0;
        }
      }
      hr {
        border: none;
        border-top: 1px solid $color-border;
        margin: $space-sm 0;
      }
      img {
        max-width: 100%;
        height: auto;
        border-radius: $radius-sm;
      }
      a {
        color: $color-primary;
        text-decoration: underline;
      }
      table {
        border-collapse: collapse;
        width: 100%;
        margin: $space-sm 0;
        table-layout: fixed;

        td,
        th {
          border: 1px solid $color-border;
          padding: 6px 10px;
          position: relative;
          vertical-align: top;
        }
        th {
          background: $color-bg;
          font-weight: 600;
          text-align: left;
        }
        .selectedCell::after {
          content: "";
          position: absolute;
          inset: 0;
          background: rgba($color-primary, 0.12);
          pointer-events: none;
        }
      }
    }
  }
}

.tte__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 28px;
  padding: 0;
  border: none;
  background: transparent;
  border-radius: 5px;
  cursor: pointer;
  color: $color-text-muted;
  font-size: 13px;
  transition:
    background 0.15s,
    color 0.15s;

  &--text {
    width: auto;
    min-width: 26px;
    padding: 0 6px;
    font-weight: 700;
    font-size: 12px;
  }

  &--strike {
    text-decoration: line-through;
  }

  &:hover:not(:disabled) {
    background: $color-border;
    color: $color-text;
  }

  &.active {
    background: $color-primary;
    color: #fff;
  }

  &:disabled {
    opacity: 0.35;
    cursor: default;
  }
}
</style>
