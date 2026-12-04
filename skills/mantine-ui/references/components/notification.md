# Notification

`notifications.show` from `@mantine/notifications` confirms that something happened. It is read
briefly and then dismissed, so it carries only a short or medium-length message.

- `title` names the event (`Entry created`, `Changes saved`, `Upload failed`); `message` is a
  concise identifier or actionable sentence (`hello-world · Blog post`, `3 files uploaded`).
- Never put JSON, code, lists, logs or other long content in a notification. A tall notification
  can be clipped by the default max height, and auto-close can hide it before it is read. Show
  structured output on the page instead: a code block under the form, a details drawer or a table.
- If a task combines a success notification with generated JSON or code, separate the two:
  show the output on the page and use the notification only to confirm completion.
- Keep the default `autoClose`. `autoClose: false` is for errors the user must act on.
- Error notifications say what to do next (`Could not save, check the highlighted fields`), not
  the raw error.

```tsx
notifications.show({ title: 'Entry created', message: `${entry.key} · ${model.name}` });
```
