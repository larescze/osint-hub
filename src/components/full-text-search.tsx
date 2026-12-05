import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'

type FullTextSearchProps = {
	query: string
	onQueryChange: (query: string) => void
}

const PLACEHOLDER_TEXT = 'Search names, categories, descriptions, notes...'

export default function FullTextSearch({
	query,
	onQueryChange,
}: FullTextSearchProps) {
	return (
		<div className="relative w-full max-w-[380px] min-w-0 flex-1">
			<MagnifyingGlassIcon
				className="pointer-events-none absolute left-3 top-1/2 z-10 size-5 -translate-y-1/2 text-gray-500"
				aria-hidden="true"
			/>

			<input
				type="search"
				value={query}
				placeholder={PLACEHOLDER_TEXT}
				onChange={(event) => onQueryChange(event.target.value)}
				className="w-full min-w-0 truncate rounded-md border border-gray-300 bg-white py-2 pl-10 pr-3 text-sm text-gray-900 outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
				aria-label="Full-text search this category"
			/>
		</div>
	)
}
