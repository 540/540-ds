---
predictable: spec
---
# Deck wheel gestures

<!-- predictable:capability={"authors":["runner"],"backlog":false,"covers":["wheel.wheelDelta","wheel.createWheelGesture","src/components/organisms/Deck/wheel.ts"],"created":"","guidelines":[],"id":"SPEC-1247","lastModified":"","lastVerified":"","proseDigest":"17aa1bc741472ad4","relatedSpecs":[]} -->
**Areas:** Organisms

The wheel helpers of the Deck (src/components/organisms/Deck/wheel.ts) turn mouse-wheel and trackpad events into talk steps for the Deck and Steps islands. DECK_STEP_EVENT is the string 'ds540:deck-step'. wheelDelta(e, pageHeight) gives the vertical distance of a wheel event in pixels: deltaY as it comes when deltaMode is 0, deltaY times 16 when deltaMode is 1 (lines), and deltaY times pageHeight when deltaMode is 2 (pages). createWheelGesture() returns a function that takes (delta, now in milliseconds) and answers 1 (forward), -1 (back) or 0. It groups events into gestures: a new gesture starts when at least 200 ms passed since the previous event, when the sign of delta flips, or when, in the middle of a run of close events that had already faded below half of its earlier peak, the events grow again (the mean of the latest 5 sizes is more than twice the mean of the 5 before plus 2 px, and the newest is at least 8 px); a run that only speeds up never starts a new gesture. A gesture adds up its deltas and answers 1 or -1, by the sign of the total, on the event whose total first reaches 40 px in absolute value, and it answers a move only once: one notch, a fast spin or a swipe with its whole inertia tail moves the talk once. For 500 ms after a move no event answers a move, but a gesture that starts during those 500 ms is still noted and moves once they are over. Every other event answers 0.
