import { useMemo, useState } from 'react'
import type { DataColumnSpec } from '../components/data-table'
import type { CategoryMeta } from './useSectionData'

export type FilterOption = {
	value: string
	label: string
	categoryInfo?: CategoryMeta
}

export type TableFilter = {
	id: string
	label: string
	type: 'tags' | 'array' | 'status'
	options: FilterOption[]
	selected: Set<string>
	onChange: (next: Set<string>) => void
}

function getSearchableText(value: unknown): string {
	if (value == null) return ''
	if (Array.isArray(value)) return value.map(getSearchableText).join(' ')
	if (typeof value === 'object') {
		return Object.values(value as Record<string, unknown>)
			.map(getSearchableText)
			.join(' ')
	}
	return String(value)
}

function normalizeSearchText(value: string): string {
	return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase()
}

function getSearchTerms(query: string): string[] {
	return normalizeSearchText(query).split(/\s+/).filter(Boolean)
}

function matchesSearch(row: object, terms: string[]): boolean {
	const text = normalizeSearchText(getSearchableText(row))
	return terms.every((term) => text.includes(term))
}

export function normalizeStatus(value: unknown): 'yes' | 'no' | 'na' {
	if (value === true) return 'yes'
	if (value === false) return 'no'
	return 'na'
}

// Missing values (shown as N/A) are unified to undefined, which the table keeps
// last in both sort directions.
export function getCellValue<T extends object>(
	spec: DataColumnSpec<T>,
	row: T,
): unknown {
	const value = spec.accessorFn
		? spec.accessorFn(row)
		: (row as Record<string, unknown>)[String(spec.accessorKey ?? spec.id)]
	if (Array.isArray(value) && value.length === 0) return undefined
	return value ?? undefined
}

// Values of a record that the column's filter options are matched against
function getFilterValues<T extends object>(
	spec: DataColumnSpec<T>,
	row: T,
): string[] {
	const value = getCellValue(spec, row)
	if (spec.type === 'status') return [normalizeStatus(value)]
	const items = (value as string[] | undefined) ?? []
	return spec.type === 'tags' ? items.map((tag) => tag.toUpperCase()) : items
}

function matchesFilter<T extends object>(
	spec: DataColumnSpec<T>,
	row: T,
	selected: Set<string>,
): boolean {
	return getFilterValues(spec, row).some((value) => selected.has(value))
}

function getFilterOptions<T extends object>(
	spec: DataColumnSpec<T>,
	data: T[],
	categoryMeta: Record<string, CategoryMeta>,
): FilterOption[] {
	if (spec.type === 'tags') {
		return Object.entries(categoryMeta).map(([code, categoryInfo]) => ({
			value: code,
			label: `${categoryInfo.name} (${code})`,
			categoryInfo,
		}))
	}

	const used = new Set(data.flatMap((row) => getFilterValues(spec, row)))
	if (spec.type === 'status') {
		return [
			{ value: 'yes', label: 'Yes' },
			{ value: 'no', label: 'No' },
			...(used.has('na') ? [{ value: 'na', label: 'N/A' }] : []),
		]
	}
	return [...used]
		.sort((a, b) => a.localeCompare(b))
		.map((value) => ({ value, label: value }))
}

// Full-text search and column filters of a table. 
// A record has to match the search and all filters.
export function useTableFilters<T extends object>(
	data: T[],
	specs: DataColumnSpec<T>[],
	categoryMeta: Record<string, CategoryMeta>,
) {
	const [searchQuery, setSearchQuery] = useState('')
	const [selected, setSelected] = useState<Record<string, Set<string>>>({})

	const filterDefinitions = useMemo(
		() =>
			specs.flatMap((spec): Omit<TableFilter, 'selected'>[] => {
				if (spec.type === 'text' || spec.type === 'link') return []
				return [
					{
						id: spec.id,
						label: spec.headerLabel ?? spec.id,
						type: spec.type,
						options: getFilterOptions(spec, data, categoryMeta),
						onChange: (next) =>
							setSelected((prev) => ({ ...prev, [spec.id]: next })),
					},
				]
			}),
		[specs, data, categoryMeta],
	)

	const filters = filterDefinitions.map((filter) => ({
		...filter,
		selected: selected[filter.id] ?? new Set<string>(),
	}))

	const filteredData = useMemo(() => {
		const terms = getSearchTerms(searchQuery)
		const activeSpecs = specs.filter((spec) => selected[spec.id]?.size)
		if (terms.length === 0 && activeSpecs.length === 0) return data

		return data.filter(
			(row) =>
				activeSpecs.every((spec) =>
					matchesFilter(spec, row, selected[spec.id]),
				) && matchesSearch(row, terms),
		)
	}, [data, specs, searchQuery, selected])

	const hasActiveFilters =
		searchQuery !== '' || Object.values(selected).some((s) => s.size > 0)

	const clearFilters = () => {
		setSelected({})
		setSearchQuery('')
	}

	return {
		searchQuery,
		setSearchQuery,
		filters,
		hasActiveFilters,
		clearFilters,
		filteredData,
	}
}
