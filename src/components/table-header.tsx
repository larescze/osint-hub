import { flexRender, type Header } from '@tanstack/react-table'
import ColumnFilter from './column-filter'
import type { TableFilter } from '../hooks/useTableFilters'

type TableHeaderProps<T> = {
	header: Header<T, unknown>
	centered?: boolean
	filter?: TableFilter
	measureOnly?: boolean
}

export default function TableHeader<T>({
	header,
	centered = false,
	filter,
	measureOnly = false,
}: TableHeaderProps<T>) {
	return (
		<div
			className={`flex items-center gap-1 px-6 ${centered ? 'justify-center' : ''}`}
		>
			{flexRender(header.column.columnDef.header, header.getContext())}
			{{
				asc: <span style={{ color: '#111111' }}>↑</span>,
				desc: <span style={{ color: '#111111' }}>↓</span>,
			}[header.column.getIsSorted() as string] ?? null}
			{filter &&
				(measureOnly ? (
					<span className="size-6" />
				) : (
					<ColumnFilter {...filter} />
				))}
		</div>
	)
}
