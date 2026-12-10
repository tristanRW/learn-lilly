# Route

A vertical sequence of waypoints on a dashed path — for an About timeline or the steps of a service.

```html
<ol class="ct-route" aria-label="How a project runs">
  <li class="ct-waypoint" aria-current="step">
    <span class="ct-waypoint__when">Week 1–2</span>
    <span class="ct-waypoint__pin" aria-hidden="true"></span>
    <div class="ct-waypoint__body">
      <h3 class="ct-waypoint__title">Plot<span class="ct-waypoint__now">now</span></h3>
      <p class="ct-waypoint__text">One or two sentences.</p>
    </div>
  </li>
</ol>
```
- Pins are hollow `ink` rings; the current waypoint (`aria-current`) is filled with the accent and marked "now".
- Under 480px container width the `when` label moves above the title.
