import { useMemo, useRef, useState, useLayoutEffect } from 'react'
import {
	useReactTable,
	getCoreRowModel,
	getSortedRowModel,
	flexRender,
	createColumnHelper,
	type ColumnDef,
	type SortingState,
} from '@tanstack/react-table'
import ExternalNavigationDialog from './external-navigation-dialog'
import Tag from './tag'
import type { CategoryMeta } from '../hooks/useSectionData'
import Note from './note'
import {
	ArrowTopRightOnSquareIcon,
	ExclamationCircleIcon,
} from '@heroicons/react/24/outline'
import { twMerge } from 'tailwind-merge'
import FiltersPanel from './filters-panel'
import TableHeader from './table-header'
import {
	getCellValue,
	normalizeStatus,
	useTableFilters,
} from '../hooks/useTableFilters'

type ColumnType = 'text' | 'link' | 'tags' | 'status' | 'array'

type StatusValue = boolean | null | undefined

export type DataColumnSpec<T extends object> = {
	id: string
	header?: React.ReactNode
	headerLabel?: string
	type: ColumnType
	accessorKey?: keyof T
	accessorFn?: (row: T) => unknown
	sortable?: boolean
	// link-specific
	linkHrefKey?: keyof T
	linkHrefAccessor?: (row: T) => string | null | undefined
	// optional classes
	headerClassName?: string
	cellClassName?: string
	noteDataKey?: keyof T
}

export type DataTableProps<T extends object> = {
	data: T[]
	columns: Array<DataColumnSpec<T>>
	categoryMeta?: Record<string, CategoryMeta>
	stickyHeader?: boolean
	scrollContainerSelector?: string // CSS selector for scroll container that affects header position (defaults to 'main')
	initialSorting?: SortingState
	onSortingChange?: (sorting: SortingState) => void
}

const NO_CATEGORIES: Record<string, CategoryMeta> = {}

// A source is treated as non-functional only when `functional` is explicitly false.
// null/undefined/true are all considered functional.
function isNonFunctional(record: unknown): boolean {
	return (record as { functional?: boolean | null })?.functional === false
}

export default function DataTable<T extends object>(props: DataTableProps<T>) {
	const {
		data,
		columns: specs,
		categoryMeta = NO_CATEGORIES,
		stickyHeader = true,
		scrollContainerSelector = 'main',
		initialSorting = [],
		onSortingChange,
	} = props
	const columnHelper = createColumnHelper<T>()

	const [sorting, setSorting] = useState<SortingState>(initialSorting)
	const {
		searchQuery,
		setSearchQuery,
		filters,
		hasActiveFilters,
		clearFilters,
		filteredData,
	} = useTableFilters(data, specs, categoryMeta)
	const headerRef = useRef<HTMLTableSectionElement | null>(null)
	const stickyHeaderRef = useRef<HTMLDivElement | null>(null)
	const tableContainerRef = useRef<HTMLDivElement | null>(null)

	// Sync sticky header with widths and scroll position
	useLayoutEffect(() => {
		if (!stickyHeader) return
		const onScrollOrResize = () => {
			if (!headerRef.current) return
			const top = headerRef.current.getBoundingClientRect().top
			if (!tableContainerRef.current || !stickyHeaderRef.current) return
			const ths = headerRef.current.querySelectorAll('th')
			const widths = Array.from(ths).map(
				(th) => th.getBoundingClientRect().width,
			)
			widths.forEach((width, index) => {
				;(stickyHeaderRef.current?.children[index] as HTMLElement).style.width =
					`${width}px`
			})
			;(stickyHeaderRef.current as HTMLDivElement).scrollLeft = (
				tableContainerRef.current as HTMLDivElement
			).scrollLeft
		}

		onScrollOrResize()
		window.addEventListener('resize', onScrollOrResize)
		const scrollEl = document.querySelector(scrollContainerSelector)
		scrollEl?.addEventListener('scroll', onScrollOrResize)
		tableContainerRef.current?.addEventListener('scroll', onScrollOrResize)
		return () => {
			window?.removeEventListener('resize', onScrollOrResize)
			scrollEl?.removeEventListener('scroll', onScrollOrResize)
			tableContainerRef.current?.removeEventListener('scroll', onScrollOrResize)
		}
	})

	// biome-ignore lint/correctness/useExhaustiveDependencies: intended to run only once
	const columns = useMemo<ColumnDef<T, unknown>[]>(() => {
		return specs.map((spec) => {
			const headerNode = spec.header ?? spec.headerLabel ?? spec.id

			// Yes/No columns sort by Yes, list columns by the number of items. Both
			// start descending (Yes / most items first), the rest alphabetically.
			const isStatus = spec.type === 'status'
			const isList = spec.type === 'tags' || spec.type === 'array'
			const sortValue = (value: unknown) =>
				isStatus ? Number(value) : (value as unknown[]).length

			return columnHelper.accessor((row) => getCellValue(spec, row), {
				id: spec.id,
				header: () => (
					<button
						type="button"
						className={twMerge('h-[40px] uppercase', spec.headerClassName)}
					>
						{headerNode}
					</button>
				),
				cell: (info) => {
					const row = info.row.original
					switch (spec.type) {
						case 'text': {
							const value = info.getValue() as string | null | undefined
							return (
								<div
									className="text-sm text-gray-600"
									style={{ color: '#111111' }}
								>
									{/* biome-ignore lint/suspicious/noExplicitAny: <explanation> */}
									<Note note={(row as any)[spec.noteDataKey as string]}>
										{value ?? <Tag variant="secondary">N/A</Tag>}
									</Note>
								</div>
							)
						}
						case 'array': {
							const value = info.getValue() as string[] | null
							return (
								<div
									className="text-sm text-gray-600"
									style={{ color: '#111111' }}
								>
									{!value ? (
										<Tag variant="secondary">N/A</Tag>
									) : (
										value?.map((word, i) => {
											if (i === value.length - 1) return word
											return [word, ', ']
										})
									)}
								</div>
							)
						}

						case 'link': {
							const label = info.getValue() as string | null | undefined
							const href = spec.linkHrefAccessor
								? spec.linkHrefAccessor(row)
								: spec.linkHrefKey
									? (row as unknown as { [key: string]: unknown })[
											spec.linkHrefKey as string
										]
									: undefined
							if (isNonFunctional(row)) {
								return (
									<div className="flex items-center gap-1 h-full">
										<ExclamationCircleIcon className="size-[24px] p-1 bg-neutral-200 rounded-full inline-block mr-1 shrink-0 text-neutral-800 align-text-bottom" />
										<Note
											note="This source is no longer available"
											as="div"
											className="whitespace-nowrap "
										>
											<span className="font-medium whitespace-normal align-top">
												{label}
											</span>
										</Note>
									</div>
								)
							}
							if (href) {
								return (
									<ExternalNavigationDialog
										trigger={
											<div className="flex items-center gap-1 h-full">
												<Note
													note={
														isNonFunctional(row)
															? 'This source is no longer available'
															: ''
													}
													as="div"
													className="whitespace-nowrap "
												>
													<span className="font-medium underline cursor-pointer whitespace-normal align-top">
														{label}
													</span>
													{'\u00A0'}
													<ArrowTopRightOnSquareIcon className="size-4 cursor-pointer inline ml-1" />
												</Note>
											</div>
										}
										href={href as string}
									/>
								)
							}
							return label ? (
								<span className="font-medium">{label}</span>
							) : (
								<Tag variant="secondary">N/A</Tag>
							)
						}

						case 'tags': {
							const tags = (info.getValue() as Array<string>) ?? []
							return (
								<div className="flex flex-wrap gap-1">
									{tags.length === 0 ? (
										<Tag variant="secondary">N/A</Tag>
									) : (
										tags.map((tag) => {
											const tagUpper = String(tag).toUpperCase()
											const catInfo = categoryMeta[tagUpper]
											return (
												<Tag
													key={tagUpper}
													variant="secondary"
													categoryInfo={catInfo}
												>
													{tagUpper}
												</Tag>
											)
										})
									)}
								</div>
							)
						}

						default: {
							// status
							const normalized = normalizeStatus(info.getValue() as StatusValue)
							const variantMap = {
								yes: 'success' as const,
								no: 'error' as const,
								na: 'default' as const,
							}
							return (
								<Note
									note={
										spec.noteDataKey
											? // biome-ignore lint/suspicious/noExplicitAny: <explanation>
												(row as any)[spec.noteDataKey as string]
											: null
									}
									className="flex items-center gap-1 justify-center"
								>
									<Tag variant={variantMap[normalized]}>
										{normalized === 'yes'
											? 'Yes'
											: normalized === 'no'
												? 'No'
												: 'N/A'}
									</Tag>
								</Note>
							)
						}
					}
				},
				enableSorting: spec.sortable,
				sortDescFirst: isStatus || isList,
				sortUndefined: 'last',
				sortingFn:
					isStatus || isList
						? (rowA, rowB, id) =>
								sortValue(rowA.getValue(id)) - sortValue(rowB.getValue(id))
						: 'alphanumeric',
			})
		})
	}, [specs, categoryMeta])

	const specById = useMemo(() => {
		const map: Record<string, DataColumnSpec<T>> = {}
		for (const s of specs) {
			map[s.id] = s
		}
		return map
	}, [specs])

	const table = useReactTable({
		data: filteredData,
		columns,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		onSortingChange: (updater) => {
			const next = typeof updater === 'function' ? updater(sorting) : updater
			setSorting(next)
			onSortingChange?.(next)
		},
		state: { sorting },
	})

	// Keep non-functional sources at the end of the table regardless of the
	// active column sort. `filter` is stable, so ordering within each group
	// (i.e. the user's chosen sort) is preserved.
	const sortedRows = table.getRowModel().rows
	const orderedRows = [
		...sortedRows.filter((r) => !isNonFunctional(r.original)),
		...sortedRows.filter((r) => isNonFunctional(r.original)),
	]

	return (
		<div className="space-y-4">
			<FiltersPanel
				searchQuery={searchQuery}
				onSearchQueryChange={setSearchQuery}
				filters={filters}
				hasActiveFilters={hasActiveFilters}
				onClearFilters={clearFilters}
			/>
			<div className="bg-white rounded-lg shadow border border-gray-200">
				{stickyHeader && (
					<div
						className={`
						overflow-hidden
						w-full
						sticky
						top-0
						z-20
						bg-gray-50
						border
						border-gray-200
						mb-[-42px]
					`}
					>
						<div className="flex overflow-hidden" ref={stickyHeaderRef}>
							{(table.getHeaderGroups()[0]?.headers ?? []).map((header) => (
								<div
									key={header.id}
									className="shrink-0 text-left text-xs font-medium uppercase tracking-wider cursor-pointer hover:bg-gray-100 whitespace-nowrap"
									style={{ color: '#111111' }}
									onClick={header.column.getToggleSortingHandler()}
								>
									<TableHeader
										header={header}
										centered={specById[header.column.id].type === 'status'}
										filter={filters.find((f) => f.id === header.column.id)}
									/>
								</div>
							))}
						</div>
					</div>
				)}

				<div className="overflow-x-auto" ref={tableContainerRef}>
					<table className="table-fixed min-w-full divide-y divide-gray-200">
						<thead
							className="bg-gray-50 opacity-0 pointer-events-none"
							ref={headerRef}
						>
							{table.getHeaderGroups().map((headerGroup) => (
								<tr key={headerGroup.id}>
									{headerGroup.headers.map((header) => (
										<th
											key={header.id}
											className="relative text-left text-xs font-medium uppercase tracking-wider cursor-pointer hover:bg-gray-100 whitespace-nowrap"
											style={{ color: '#111111' }}
											onClick={header.column.getToggleSortingHandler()}
										>
											<TableHeader
												header={header}
												centered={specById[header.column.id].type === 'status'}
												filter={filters.find((f) => f.id === header.column.id)}
												measureOnly
											/>
										</th>
									))}
								</tr>
							))}
						</thead>
						<tbody className="bg-white divide-y divide-gray-200">
							{orderedRows.map((row) => (
								<tr
									key={row.id}
									className={
										isNonFunctional(row.original)
											? 'bg-neutral-100 *:*:!text-gray-600'
											: 'hover:bg-gray-50'
									}
								>
									{row.getVisibleCells().map((cell) => {
										const spec = specById[cell.column.id as string]
										let extraStyle: Record<string, unknown> | undefined =
											undefined
										if (spec?.type === 'text') {
											const v = cell.getValue() as unknown
											const length =
												typeof v === 'string'
													? v.length
													: v == null
														? 0
														: String(v).length
											if (length > 20) {
												extraStyle = { minWidth: '380px' }
											}
										}
										const alignClass =
											spec?.type === 'status' ? 'text-center' : ''
										return (
											<td
												key={cell.id}
												className={`px-6 h-[40px] py-2 text-sm ${alignClass}`}
												style={{ color: '#111111', ...(extraStyle || {}) }}
											>
												{flexRender(
													cell.column.columnDef.cell,
													cell.getContext(),
												)}
											</td>
										)
									})}
								</tr>
							))}
						</tbody>
					</table>
				</div>

				{orderedRows.length === 0 && (
					<div className="text-center py-12">
						<p className="text-gray-500" style={{ color: '#111111' }}>
							No records found
						</p>
					</div>
				)}
			</div>
		</div>
	)
}
