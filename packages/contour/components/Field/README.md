# Field

A labelled input or textarea with optional help text and an error message. The input sits inside a drafted frame (`.ct-control`) that turns accent when focused and redline when invalid.

```html
<div class="ct-field">
  <label class="ct-field__label" for="email">Email</label>
  <span class="ct-control ct-framed">
    <input class="ct-input" id="email" type="email" autocomplete="email" aria-invalid="true" aria-describedby="email-err">
  </span>
  <p class="ct-field__error" id="email-err">Enter an email address like name@example.com</p>
</div>
```
- Labels are always visible above the field; help text goes between label and field, linked with `aria-describedby`.
- Errors say how to fix the problem, in words — no icons.
