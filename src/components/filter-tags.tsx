import { useLayoutEffect, useRef, useState } from 'react'
import { ChevronDownIcon } from '@heroicons/react/24/outline'
import Tag from './tag'
import type { TableFilter } from '../hooks/useTableFilters'

type FilterTagsProps = Pick<
	TableFilter,
	'label' | 'options' | 'selected' | 'onChange'
>

const GAP = 8
const TOGGLE_CLASS =
	'inline-flex items-center gap-1 rounded-full border-black px-2 py-1 text-xs font-medium text-black cursor-pointer select-none transition-colors hover:border-slate-500 hover:bg-slate-100 hover:text-slate-800'

export default function FilterTags({
	label,
	options,
	selected,
	onChange,
}: FilterTagsProps) {
	const [expanded, setExpanded] = useState(false)
	const [layout, setLayout] = useState<{
		containerWidth: number
		tagWidths: number[]
		toggleWidth: number
		fullHeight: number
		rowHeight: number
	} | null>(null)

	const containerRef = useRef<HTMLDivElement | null>(null)
	const fieldsetRef = useRef<HTMLFieldSetElement | null>(null)
	const toggleRef = useRef<HTMLButtonElement | null>(null)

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

	const items = options.map(({ value, label, categoryInfo }, i) => {
		const active = selected.has(value)
		const hidden = collapsed && i >= visibleCount

		return (
			<button
				key={value}
				type="button"
				data-tag-btn=""
				className={`p-0 m-0 bg-transparent border-0 cursor-pointer text-left transition-opacity duration-300 motion-reduce:transition-none ${
					hidden ? 'pointer-events-none opacity-0' : 'opacity-100'
				}`}
				aria-pressed={active}
				aria-hidden={hidden || undefined}
				tabIndex={hidden ? -1 : undefined}
				onClick={() => toggle(value)}
			>
				<Tag
					variant={active ? 'info' : 'secondary'}
					size="sm"
					categoryInfo={categoryInfo}
					code={value}
				>
					{label}
				</Tag>
			</button>
		)
	})

	const toggleButton = (
		<button
			key="toggle"
			ref={toggleRef}
			type="button"
			className={TOGGLE_CLASS}
			aria-expanded={expanded}
			onClick={() => setExpanded((v) => !v)}
		>
			<ChevronDownIcon
				className={`size-3.5 transition-transform duration-300 ${
					expanded ? 'rotate-180' : ''
				}`}
				aria-hidden="true"
			/>
			{expanded ? 'Show less' : 'Show all'}
		</button>
	)

	if (overflowing) {
		items.splice(toggleIndex, 0, toggleButton)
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
