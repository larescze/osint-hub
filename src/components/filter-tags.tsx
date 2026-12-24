import { useLayoutEffect, useRef, useState } from 'react'
import FilterTag from './filter-tag'
import ToggleButton from './toggle-button'
import type { TableFilter } from '../hooks/useTableFilters'

type FilterTagsProps = Pick<
	TableFilter,
	'label' | 'options' | 'selected' | 'onChange'
>

type LayoutProps = {
	containerWidth: number
	tagWidths: number[]
	toggleWidth: number
	fullHeight: number
	rowHeight: number
}

const GAP = 8

export default function FilterTags({
	label,
	options,
	selected,
	onChange,
}: FilterTagsProps) {
	const [expanded, setExpanded] = useState(false)
	const [layout, setLayout] = useState<LayoutProps | null>(null)

	const containerRef = useRef<HTMLDivElement>(null)
	const fieldsetRef = useRef<HTMLFieldSetElement>(null)
	const toggleRef = useRef<HTMLButtonElement>(null)

	const optionsKey = options.map((option) => option.value).join(',')

	// biome-ignore lint/correctness/useExhaustiveDependencies: measure again when the options change
	useLayoutEffect(() => {
		const container = containerRef.current
		const fieldset = fieldsetRef.current
		if (!container || !fieldset) return

		const measure = () => {
			const tagEls = Array.from(
				fieldset.querySelectorAll<HTMLElement>('[data-tag-btn]'),
			)
			const tagWidths = tagEls.map((el) => el.offsetWidth)
			const toggleWidth = toggleRef.current?.offsetWidth ?? 0
			const first = fieldset.firstElementChild as HTMLElement | null

			setLayout({
				containerWidth: container.clientWidth,
				tagWidths,
				toggleWidth,
				fullHeight: fieldset.offsetHeight,
				rowHeight: first?.offsetHeight ?? fieldset.offsetHeight,
			})
		}

		measure()
		const observer = new ResizeObserver(measure)
		observer.observe(container)
		observer.observe(fieldset)
		return () => observer.disconnect()
	}, [optionsKey])

	const toggle = (value: string) => {
		const next = new Set(selected)
		next.has(value) ? next.delete(value) : next.add(value)
		onChange(next)
	}

	let visibleCount = options.length
	if (layout && layout.tagWidths.length === options.length) {
		const { containerWidth, tagWidths, toggleWidth } = layout
		const totalWidth =
			tagWidths.reduce((sum, w) => sum + w, 0) +
			GAP * Math.max(tagWidths.length - 1, 0)

		if (totalWidth > containerWidth) {
			let used = toggleWidth
			let count = 0
			for (const w of tagWidths) {
				if (used + GAP + w > containerWidth) break
				used += GAP + w
				count++
			}
			visibleCount = count
		}
	}

	const overflowing = visibleCount < options.length
	const collapsed = overflowing && !expanded
	const toggleIndex = expanded ? options.length : visibleCount

	const items = options.map((option, i) => (
		<FilterTag
			key={option.value}
			option={option}
			active={selected.has(option.value)}
			hidden={collapsed && i >= visibleCount}
			onClick={() => toggle(option.value)}
		/>
	))

	if (overflowing) {
		items.splice(
			toggleIndex,
			0,
			<ToggleButton
				key="toggle"
				ref={toggleRef}
				expanded={expanded}
				onClick={() => setExpanded((v) => !v)}
			/>,
		)
	}

	const height = layout
		? collapsed
			? layout.rowHeight
			: layout.fullHeight
		: undefined

	return (
		<div ref={containerRef} className="relative min-w-0 flex-1">
			<div
				className="overflow-hidden transition-[height] duration-300 ease-in-out motion-reduce:transition-none"
				style={{ height }}
			>
				<fieldset
					ref={fieldsetRef}
					className="m-0 flex min-w-0 flex-wrap items-center gap-2 border-0 p-0"
					aria-label={`Filter by ${label}`}
				>
					{items}
				</fieldset>
			</div>
		</div>
	)
}
