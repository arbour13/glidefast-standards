# Build Accessible Interfaces

Everyone who uses the portal must be able to see where they are and reach every control, with a keyboard as well as a mouse.

## Show a Full Focus Ring

Every focusable element shows a full focus ring when it has keyboard focus. Check all four sides: an ancestor with `overflow: hidden` often clips the ring. Fix the clipping, or draw the ring inside the element, and never remove the ring.

## Make a Closed Panel Inert

A closed panel, drawer, or menu is `inert`, so keyboard focus and screen readers cannot reach what the user cannot see. A hidden element also gives its space back, so the page does not hold a gap for it.

## Start Collapsible Sections Closed

A collapsible section starts closed. The user opens what they need.