import Tag from './tag'
import type { FilterOption } from '../hooks/useTableFilters'

type FilterTagProps = {
	option: FilterOption
	active: boolean
	hidden: boolean
	onClick: () => void
}

export default function FilterTag({
	option,
	active,
	hidden,
	onClick,
}: FilterTagProps) {
	const { value, label, categoryInfo } = option

	return (
		<button
			type="button"
			data-tag-btn=""
			className={`p-0 m-0 bg-transparent border-0 cursor-pointer text-left transition-opacity duration-300 motion-reduce:transition-none ${
				hidden ? 'pointer-events-none opacity-0' : 'opacity-100'
			}`}
			aria-pressed={active}
			aria-hidden={hidden || undefined}
			tabIndex={hidden ? -1 : undefined}
			onClick={onClick}
		>
			<Tag
				variant={active ? 'info' : 'secondary'}
				size="sm"
				categoryInfo={categoryInfo}
				code={value}
			>
				{label}
			</Tag>
		</button>
	)
}
