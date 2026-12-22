import type { TableFilter } from '../hooks/useTableFilters'
import FilterTags from './filter-tags'
import FullTextSearch from './full-text-search'

type FiltersPanelProps = {
	searchQuery: string
	onSearchQueryChange: (query: string) => void
	filters: TableFilter[]
	hasActiveFilters: boolean
	onClearFilters: () => void
}

export default function FiltersPanel({
		searchQuery,
		onSearchQueryChange,
		filters,
		hasActiveFilters,
		onClearFilters,
	}: FiltersPanelProps) {

	const categoryFilters = filters.filter((f) => f.type === 'tags')

	return (
		<section
			className="rounded-lg border border-gray-200 bg-gray-50 p-4 shadow-sm"
			aria-labelledby="filters-panel-title"
		>
			<div className="mb-3 flex items-center justify-end gap-4">
				<h2
					id="filters-panel-title"
					className="text-sm font-semibold uppercase tracking-wider mr-auto"
					style={{ color: '#111111' }}
				>
					Filters
				</h2>
				{hasActiveFilters && (
					<button
						type="button"
						className="text-xs text-blue-600 hover:underline"
						onClick={onClearFilters}
					>
						Clear filters
					</button>
				)}
				<FullTextSearch
					query={searchQuery}
					onQueryChange={onSearchQueryChange}
				/>
			</div>
			<div className="flex flex-col gap-3">
				{categoryFilters.map((filter) => (
					<div key={filter.id} className="flex gap-x-4 gap-y-1 max-md:flex-col">
						<span className="text-xs font-medium text-gray-600 w-28 shrink-0 md:pt-1.5">
							{filter.label}
						</span>
						<FilterTags {...filter} />
					</div>
				))}
			</div>
		</section>
	)
}