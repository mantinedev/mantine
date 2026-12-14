# RingProgress

- **The label holds the value only**: the number (`8`, `72%`), at most with a short unit symbol.
  The caption (`of 15 min`, `Daily goal`) and any sentence go next to or under the ring. The
  label area is the ring's size minus four times its thickness (68px for `size={124}`
  `thickness={14}`), and dynamic text (`of 120 min`, a translated caption) outgrows it and runs
  into the ring.
- **Small totals are segmented.** When the total is a small count (minutes of a daily goal,
  lessons of a unit, steps of a setup, up to about 24), set `segments` to the total so people
  can count the filled parts: `segments={15}` with `sections={[{ value: (8 / 15) * 100, color }]}`.
  Leave `roundCaps` off with segments: on a short segment the rounded ends meet and the
  segments turn into dots. Percentages and large totals stay continuous. 9.x: `segments` does
  not exist; build the same with one section per segment, `sectionGap` and
  `rootColor="transparent"`.
- Give the ring an `aria-label` that says what it measures and the value in words (`Daily goal:
  8 of 15 minutes`).
- Keep `thickness` at about a tenth of `size`; a thicker ring leaves no room for the value.

```tsx
<Group gap="md" wrap="nowrap">
  <RingProgress
    aria-label="Daily goal: 8 of 15 minutes"
    size={96}
    thickness={10}
    segments={15}
    sections={[{ value: (8 / 15) * 100, color: 'orange' }]}
    label={<Text className={classes.ringValue}>8</Text>}
  />
  <div>
    <Text className={classes.ringTitle}>8 of 15 minutes</Text>
    <Text size="sm">7 more minutes to reach today's goal</Text>
  </div>
</Group>
```
