import { useMemo } from 'react'
import DataTable, { type DataColumnSpec } from '../components/data-table'
import PageLayout from '../components/page-layout'
import { useSectionData } from '../hooks/useSectionData'
import type z from 'zod'
import type { ThreatIntelligenceRecordSchema } from '../../types/schema'

type ThreatIntelligenceRecord = z.infer<typeof ThreatIntelligenceRecordSchema>

export default function ThreatIntelligencePage() {
	const { data, loading, error } = useSectionData<ThreatIntelligenceRecord>(
		'threat_intelligence',
	)

	const records: ThreatIntelligenceRecord[] = data?.data || []
	const categoryMeta = data?.meta?.categories || {}

	const columns = useMemo<DataColumnSpec<ThreatIntelligenceRecord>[]>(() => {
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
				id: 'open_source',
				type: 'status',
				accessorKey: 'open_source',
				headerLabel: 'Open Source',
			},
			{
				id: 'accessibility',
				type: 'status',
				accessorKey: 'accessibility',
				headerLabel: 'Accessibility',
				noteDataKey: 'accessibility_note',
			},
			{
				id: 'API',
				type: 'status',
				accessorKey: 'API',
				headerLabel: 'API',
				noteDataKey: 'API_note',
			},
			{
				id: 'maintained',
				type: 'status',
				accessorKey: 'maintained',
				headerLabel: 'Maintained',
				noteDataKey: 'maintained_note',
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
				title="Threat Intelligence"
				subtitle="Platforms, databases and feeds for tracking cyber threats"
			>
				<div className="flex justify-center items-center min-h-64">
					<div className="text-center">
						<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-2" />
						<p style={{ color: '#111111' }}>
							Loading threat intelligence sources...
						</p>
					</div>
				</div>
			</PageLayout>
		)
	}

	if (error) {
		return (
			<PageLayout title="Threat Intelligence">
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
			title="Threat Intelligence"
			subtitle="Platforms, databases and feeds for tracking cyber threats"
		>
			<DataTable<ThreatIntelligenceRecord>
				data={records}
				columns={columns}
				categoryMeta={categoryMeta}
				stickyHeader
				scrollContainerSelector="main"
			/>
		</PageLayout>
	)
}
