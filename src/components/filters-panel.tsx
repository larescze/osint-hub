import type { CategoryMeta } from '../hooks/useSectionData'
import CategoryFilterTags from './category-filter-tags'
import FullTextSearch from './full-text-search'

type FiltersPanelProps = {
	searchQuery: string
	onSearchQueryChange: (query: string) => void
	categoryMeta?: Record<string, CategoryMeta>
	selectedCategories?: Set<string>
	onSelectedCategoriesChange?: (next: Set<string>) => void
}

export default function FiltersPanel(props: FiltersPanelProps) {
	const {
		searchQuery,
		onSearchQueryChange,
		categoryMeta,
		selectedCategories,
		onSelectedCategoriesChange,
	} = props
	const showCategories =
		!!categoryMeta && !!selectedCategories && !!onSelectedCategoriesChange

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
				{showCategories && selectedCategories.size > 0 && (
					<button
						type="button"
						className="text-xs text-blue-600 hover:underline"
						onClick={() => onSelectedCategoriesChange(new Set())}
					>
						Clear categories
					</button>
				)}
				<FullTextSearch
					query={searchQuery}
					onQueryChange={onSearchQueryChange}
				/>
			</div>
			<div className="flex flex-col gap-3">
				{showCategories && (
					<CategoryFilterTags
						categoryMeta={categoryMeta}
						selected={selectedCategories}
						onChange={onSelectedCategoriesChange}
					/>
				)}
			</div>
		</section>
	)
}
