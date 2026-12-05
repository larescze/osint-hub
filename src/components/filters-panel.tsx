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
			<div className="flex flex-wrap items-start gap-x-4 gap-y-3">
				<h2
					id="filters-panel-title"
					className="shrink-0 text-xs font-medium uppercase tracking-wider leading-[38px] max-xl:mr-auto"
					style={{ color: '#111111' }}
				>
					Filters
				</h2>
				<div className="min-w-0 flex-1 py-[7px] max-xl:order-last max-xl:basis-full max-xl:py-0">
					{showCategories && (
						<CategoryFilterTags
							categoryMeta={categoryMeta}
							selected={selectedCategories}
							onChange={onSelectedCategoriesChange}
						/>
					)}
				</div>
				{showCategories && selectedCategories.size > 0 && (
					<button
						type="button"
						className="shrink-0 text-xs leading-[38px] text-blue-600 hover:underline"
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
		</section>
	)
}
