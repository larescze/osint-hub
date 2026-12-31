import { useMemo } from 'react'
import DataTable, { type DataColumnSpec } from '../components/data-table'
import PageLayout from '../components/page-layout'
import { useSectionData } from '../hooks/useSectionData'
import type z from 'zod'
import type { SearchEngineRecordSchema } from '../../types/schema'

type SearchEngineRecord = z.infer<typeof SearchEngineRecordSchema>

export default function SearchEnginesPage() {
	const { data, loading, error } =
		useSectionData<SearchEngineRecord>('search_engines')

	const records: SearchEngineRecord[] = data?.data || []
	const categoryMeta = data?.meta?.categories || {}

	const columns = useMemo<DataColumnSpec<SearchEngineRecord>[]>(() => {
		return [
			{
				id: 'name',
				type: 'link',
				accessorKey: 'name',
				linkHrefKey: 'link',
				headerLabel: 'Name',
			},
			{
				id: 'categories',
				type: 'tags',
				accessorKey: 'categories',
				headerLabel: 'Categories',
			},
			{
				id: 'API',
				type: 'status',
				accessorKey: 'API',
				headerLabel: 'API',
				noteDataKey: 'API_note',
			},
			{
				id: 'description',
				type: 'text',
				accessorKey: 'description',
				headerLabel: 'Description',
				sortable: false,
			},
		]
	}, [])

	if (loading) {
		return (
			<PageLayout
				title="Search Engines"
				subtitle="Advanced search operators and engines"
			>
				<div className="flex justify-center items-center min-h-64">
					<div className="text-center">
						<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-2" />
						<p style={{ color: '#111111' }}>Loading search engines...</p>
					</div>
				</div>
			</PageLayout>
		)
	}

	if (error) {
		return (
			<PageLayout title="Search Engines">
				<div className="flex justify-center items-center min-h-64">
					<div className="text-center text-red-600">
						<p className="text-lg font-semibold" style={{ color: '#111111' }}>
							Error loading data
						</p>
						<p className="text-sm" style={{ color: '#666666' }}>
							{error}
						</p>
					</div>
				</div>
			</PageLayout>
		)
	}

	return (
		<PageLayout
			title="Search Engines"
			subtitle="Advanced search operators and engines"
		>
			<DataTable<SearchEngineRecord>
				data={records}
				columns={columns}
				categoryMeta={categoryMeta}
				stickyHeader
				scrollContainerSelector="main"
			/>
		</PageLayout>
	)
}
