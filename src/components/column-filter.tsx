import * as Popover from '@radix-ui/react-popover'
import { FunnelIcon } from '@heroicons/react/24/outline'
import { FunnelIcon as FunnelSolidIcon } from '@heroicons/react/24/solid'
import Tag from './tag'
import type { TableFilter } from '../hooks/useTableFilters'

// Filter icon in the table header. Shares its state with the filters panel.
export default function ColumnFilter({
	label,
	type,
	options,
	selected,
	onChange,
}: TableFilter) {
	const active = selected.size > 0
	const Icon = active ? FunnelSolidIcon : FunnelIcon

	const toggle = (value: string) => {
		const next = new Set(type === 'status' ? [] : selected)
		selected.has(value) ? next.delete(value) : next.add(value)
		onChange(next)
	}

	return (
		<span className="inline-flex" onClick={(e) => e.stopPropagation()}>
			<Popover.Root>
				<Popover.Trigger asChild>
					<button
						type="button"
						className={`flex size-6 items-center justify-center rounded hover:bg-gray-200 ${
							active ? 'text-blue-600' : 'text-gray-500'
						}`}
						aria-label={`Filter by ${label}${active ? ` (${selected.size} selected)` : ''}`}
						title={`Filter by ${label}`}
					>
						<Icon className="size-4" aria-hidden="true" />
					</button>
				</Popover.Trigger>
				<Popover.Portal>
					<Popover.Content
						side="bottom"
						align="start"
						sideOffset={8}
						data-side="top"
						className="PopoverContent z-50 w-max min-w-[200px] max-w-[min(360px,95vw)] rounded-lg border border-gray-200 bg-white p-4 shadow-lg"
						onOpenAutoFocus={(e) => e.preventDefault()}
					>
						<div className="flex items-center justify-between gap-4">
							<div
								className="text-xs font-semibold uppercase tracking-wider"
								style={{ color: '#111111' }}
							>
								{label}
							</div>
							{active && (
								<button
									type="button"
									className="text-xs text-blue-600 hover:underline"
									onClick={() => onChange(new Set())}
								>
									Clear
								</button>
							)}
						</div>
						<div className="mt-3 flex max-h-[60vh] flex-wrap gap-2 overflow-y-auto">
							{options.map(({ value, label, categoryInfo }) => (
								<button
									key={value}
									type="button"
									className="p-0 m-0 bg-transparent border-0 cursor-pointer text-left"
									aria-pressed={selected.has(value)}
									onClick={() => toggle(value)}
								>
									<Tag
										variant={selected.has(value) ? 'info' : 'secondary'}
										categoryInfo={categoryInfo}
										code={value}
									>
										{label}
									</Tag>
								</button>
							))}
						</div>
					</Popover.Content>
				</Popover.Portal>
			</Popover.Root>
		</span>
	)
}
