import { forwardRef } from 'react'
import { ChevronDownIcon } from '@heroicons/react/24/outline'

const TOGGLE_CLASS =
	'inline-flex items-center gap-1 rounded-full border-black px-2 py-1 text-xs font-medium text-black cursor-pointer select-none transition-colors hover:border-slate-500 hover:bg-slate-100 hover:text-slate-800'

type ToggleButtonProps = {
	expanded: boolean
	onClick: () => void
}

const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(
	function ToggleButton({ expanded, onClick }, ref) {
		return (
			<button
				ref={ref}
				type="button"
				className={TOGGLE_CLASS}
				aria-expanded={expanded}
				onClick={onClick}
			>
				<ChevronDownIcon
					className={`size-3.5 transition-transform duration-300 ${
						expanded ? 'rotate-180' : ''
					}`}
					aria-hidden="true"
				/>
				{expanded ? 'Show less' : 'Show all'}
			</button>
		)
	},
)

export default ToggleButton
