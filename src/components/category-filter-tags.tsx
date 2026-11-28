import { useLayoutEffect, useRef, useState } from 'react'
import { ChevronDownIcon } from '@heroicons/react/24/outline'
import Tag from './tag'
import type { CategoryMeta } from '../hooks/useSectionData'

type CategoryFilterTagsProps = {
	categoryMeta: Record<string, CategoryMeta>
	selected: Set<string> // uppercase codes
	onChange: (next: Set<string>) => void
}

// Height of a single row of tags (size="sm" tag is 26px tall)
const COLLAPSED_HEIGHT = 28

export default function CategoryFilterTags(props: CategoryFilterTagsProps) {
	const { categoryMeta, selected, onChange } = props
	const [expanded, setExpanded] = useState(false)
	const [overflowing, setOverflowing] = useState(false)
	const listRef = useRef<HTMLFieldSetElement | null>(null)

	const codes = Object.keys(categoryMeta)

	// Measure the full content height so the toggle only shows when tags wrap
	// biome-ignore lint/correctness/useExhaustiveDependencies: re-measure when tags change
	useLayoutEffect(() => {
		const el = listRef.current
		if (!el) return
		const measure = () => setOverflowing(el.scrollHeight > COLLAPSED_HEIGHT + 1)
		measure()
		const observer = new ResizeObserver(measure)
		observer.observe(el)
		return () => observer.disconnect()
	}, [codes.length, selected.size])

	const toggle = (code: string) => {
		const next = new Set(selected)
		if (next.has(code)) next.delete(code)
		else next.add(code)
		onChange(next)
	}

	return (
		// pt-[5px] vertically centers the 28px tag row against the 38px search input
		<div className="flex min-w-0 flex-1 items-start gap-2 pt-[5px]">
			<fieldset
				ref={listRef}
				id="category-filter-tags"
				className="m-0 flex min-w-0 flex-1 flex-wrap items-center gap-2 overflow-hidden border-0 p-0"
				style={{ maxHeight: expanded ? undefined : COLLAPSED_HEIGHT }}
				aria-label="Filter by categories"
			>
				{codes.map((code) => {
					const catInfo = categoryMeta[code]
					const active = selected.has(code)
					return (
						<button
							key={code}
							type="button"
							className="p-0 m-0 bg-transparent border-0 cursor-pointer text-left"
							aria-pressed={active}
							onClick={() => toggle(code)}
						>
							<Tag
								variant={active ? 'info' : 'secondary'}
								size="sm"
								categoryInfo={catInfo}
								code={code}
							>
								{catInfo.name}
							</Tag>
						</button>
					)
				})}
				{selected.size > 0 && (
					<button
						type="button"
						className="text-xs text-blue-600 hover:underline"
						onClick={() => onChange(new Set())}
					>
						Clear
					</button>
				)}
			</fieldset>
			{(overflowing || expanded) && (
				<button
					type="button"
					className="flex size-[28px] shrink-0 items-center justify-center rounded-full text-gray-600 hover:bg-gray-200"
					aria-expanded={expanded}
					aria-controls="category-filter-tags"
					aria-label={
						expanded ? 'Show fewer categories' : 'Show all categories'
					}
					onClick={() => setExpanded((v) => !v)}
				>
					<ChevronDownIcon
						className={`size-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
					/>
				</button>
			)}
		</div>
	)
}
