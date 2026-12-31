import type React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import IndexedInternet from './pages/indexed-internet'
import ArchivedWebPage from './pages/archived-web'
import NetworkDevicesPage from './pages/network-devices'
import DarknetPage from './pages/darknet'
import SocialNetworksPage from './pages/social-networks'
import MixedPage from './pages/mixed'
import SearchEnginesPage from './pages/search-engines'
import DomainsIpsPage from './pages/domains-ips'
import ThreatIntelligencePage from './pages/threat-intelligence'
import { useSectionData } from './hooks/useSectionData'
import {
	ArchiveBoxIcon,
	ArrowLeftIcon,
	CloudIcon,
	ComputerDesktopIcon,
	EyeSlashIcon,
	GlobeAltIcon,
	MagnifyingGlassIcon,
	ShieldExclamationIcon,
	Squares2X2Icon,
	UserGroupIcon,
} from '@heroicons/react/24/outline'
import NavSidebar from './components/nav-sidebar'
import NavFloating from './components/nav-floating'
import type { NavbarCategory } from '../types/types'
import TopbarResponsive from './components/topbar-responsive'
import NotFoundPage from './pages/not-found'
import Code from './components/code'

// Category configuration
const CATEGORIES = [
	{
		name: 'Search engines',
		path: '/search-engines',
		icon: MagnifyingGlassIcon,
	},
	{
		name: 'Indexed internet',
		path: '/indexed-internet',
		icon: GlobeAltIcon,
	},
	{
		name: 'Social networks',
		path: '/social-networks',
		icon: UserGroupIcon,
	},
	{
		name: 'Darknet',
		path: '/darknet',
		icon: EyeSlashIcon,
	},
	{
		name: 'Archived web',
		path: '/archived-web',
		icon: ArchiveBoxIcon,
	},
	{
		name: 'Domains & IPs',
		path: '/domains-ips',
		icon: CloudIcon,
	},
	{
		name: 'Network devices',
		path: '/network-devices',
		icon: ComputerDesktopIcon,
	},
	{
		name: 'Threat intelligence',
		path: '/threat-intelligence',
		icon: ShieldExclamationIcon,
	},
	{
		name: 'Mixed',
		path: '/mixed',
		icon: Squares2X2Icon,
	},
] satisfies NavbarCategory[]

// Keep in sync with the "How to cite" section in README.md
const BIBTEX = String.raw`@article{lazarov2026osint,
  title     = {Comparative analysis of {OSINT} tools, techniques, and legal aspects},
  author    = {Lazarov, Willi and Moravec, Vojtech and Loutocky, Pavel and Vostoupal, Jakub and Martinasek, Zdenek},
  journal   = {Computers \& Security},
  volume    = {168},
  pages     = {104938},
  year      = {2026},
  issn      = {0167-4048},
  publisher = {Elsevier},
  doi       = {10.1016/j.cose.2026.104938}
}`

function App(): React.ReactElement {
	return (
		<>
			<div className="h-[100vh] overflow-hidden grid grid-cols-[320px_1fr] max-lg:grid-cols-1 w-[100vw] relative">
				<NavSidebar categories={CATEGORIES} />
				<NavFloating categories={CATEGORIES} />
				<main
					id="main"
					className="overflow-y-auto bg-slate-50 overflow-x-hidden lg:w-[calc(100vw-320px)]"
				>
					<TopbarResponsive />
					<Routes>
						<Route path="/" element={<Home />} />
						<Route path="/indexed-internet" element={<IndexedInternet />} />
						<Route path="/archived-web" element={<ArchivedWebPage />} />
						<Route path="/network-devices" element={<NetworkDevicesPage />} />
						<Route path="/darknet" element={<DarknetPage />} />
						<Route path="/social-networks" element={<SocialNetworksPage />} />
						<Route path="/search-engines" element={<SearchEnginesPage />} />
						<Route path="/domains-ips" element={<DomainsIpsPage />} />
						<Route
							path="/threat-intelligence"
							element={<ThreatIntelligencePage />}
						/>
						<Route path="/mixed" element={<MixedPage />} />
						<Route path="*" element={<NotFoundPage />} />
					</Routes>
				</main>
			</div>
		</>
	)
}

// Special component for the home page showing all tools
function Home() {
	const { loading, error } = useSectionData('indexed_internet')

	if (loading) return <div className="p-6">Loading...</div>
	if (error) return <div className="p-6 text-red-500">Error: {error}</div>

	return (
		<div className="p-24 max-lg:px-16 max-lg:py-20 max-md:px-9 max-md:pt-9 max-md:pb-28 max-sm:px-6 max-w-5xl">
			<h1 className="text-4xl font-bold mb-6 tracking-tight">
				OSINT Hub Homepage
			</h1>
			<p className="mb-6">
				Welcome to the open website, which presents a comparative analysis of
				OSINT tools and services for data collection and analysis. The resources
				are organized into 9 categories, with options to filter individual tools
				by their functionality. Since this field is constantly evolving, we
				welcome your contributions to help us keep the catalog up to date.
			</p>
			<h2 className="text-2xl font-bold mb-2">About</h2>
			<p className="mb-3">
				The results of the comparative analysis are part of the research paper
				entitled “Comparative analysis of OSINT tools, techniques, and legal
				aspects”, published in the journal Computers & Security. The paper is
				available at{' '}
				<a
					href="https://doi.org/10.1016/j.cose.2026.104938"
					className="font-medium underline"
					target="_blank"
					rel="noopener noreferrer"
				>
					https://doi.org/10.1016/j.cose.2026.104938
				</a>
				.
			</p>
			<p className="mb-6">
				<strong>Note: </strong>
				The comparative analysis was conducted exclusively using information
				from official repositories, product websites, and technical
				documentation, without performing empirical benchmarking of the
				identified tools and services. It is also possible that some links may
				no longer be active. In this case, we welcome updates to the dataset
				according to the instructions provided below.
			</p>
			<h2 className="text-2xl font-bold mb-2">Authors</h2>
			<p className="mb-3">
				The original authors of the comparative analysis are Willi Lazarov,
				Vojtech Moravec, Pavel Loutocky, Jakub Vostoupal, and Zdenek Martinasek.
			</p>
			<p className="mb-6">
				Special thanks go to Pavel Prochorov, Josef Bezunk, and Roman Klampar
				for their methodological and technical support in this work.
			</p>
			<h2 className="text-2xl font-bold mb-2">Acknowledgment</h2>
			<p className="mb-3">
				This project was financially supported by the Technology Agency of the
				Czech Republic, project No. FW11020057.
			</p>
			<div className="flex items-center gap-12 flex-wrap">
				<a
					href="https://tacr.gov.cz/en/"
					rel={'noopener noreferrer'}
					target="_blank"
				>
					<img
						alt="TACR Logo"
						className="h-[64px]"
						src="/osint-hub/assets/logos/logo _en_red.png"
					/>
				</a>
				<a
					href="https://www.vut.cz/en/"
					rel={'noopener noreferrer'}
					target="_blank"
				>
					<img
						alt="VUT Logo"
						className="h-[64px]"
						src="/osint-hub/assets/logos/BUT_color_RGB_EN.png"
					/>
				</a>
				<a
					href="https://www.penterep.com/en/"
					rel={'noopener noreferrer'}
					target="_blank"
				>
					<img
						alt="Penterep Logo"
						className="h-[54px]"
						src="/osint-hub/assets/logos/penterep_orange_black.png"
					/>
				</a>
			</div>
			<h2 className="text-2xl font-bold mb-2 mt-6">Contributing</h2>
			<div className="mb-6">
				<p>
					The repository can be accessed at{' '}
					<a
						href="https://github.com/larescze/osint-hub"
						className="font-medium underline"
						target="_blank"
						rel="noopener noreferrer"
					>
						https://github.com/larescze/osint-hub
					</a>
					. Contributions are welcome. You can edit the relevant dataset in{' '}
					<Code>public/data</Code> and follow the steps below (see README for
					full details).
				</p>
				<ol className="list-decimal pl-6 mt-2">
					<li>Fork the repository and create a feature branch.</li>{' '}
					<li>
						Update the relevant dataset located in <Code>public/data/</Code> and
						include all required fields. Add any new categories under{' '}
						<Code>meta.categories</Code>.
					</li>{' '}
					<li>
						Run <Code>yarn validate</Code> to check schema compliance, totals,
						undefined/unused categories, and potential duplicate tool names.
					</li>{' '}
					<li>Commit your changes and open a Pull Request</li>
				</ol>
			</div>
			<h2 className="text-2xl font-bold mb-2">How to cite</h2>
			<p className="mb-3">
				If you use or build upon the materials, please use the cite block or
				BibTeX entry below to cite the original paper (not only this web link).
			</p>
			<p className="mb-3">
				LAZAROV, Willi; MORAVEC, Vojtech; LOUTOCKY, Pavel; VOSTOUPAL, Jakub and
				MARTINASEK, Zdenek. Comparative analysis of OSINT tools, techniques, and
				legal aspects. Computers & Security. 2026, vol. 168, article no. 104938.
				ISSN 0167-4048. Available from:{' '}
				<a
					href="https://doi.org/10.1016/j.cose.2026.104938"
					className="font-medium underline"
					target="_blank"
					rel="noopener noreferrer"
				>
					https://doi.org/10.1016/j.cose.2026.104938
				</a>
				.
			</p>
			<pre className="mb-6 p-4 overflow-x-auto text-sm bg-slate-100 rounded ring-1 ring-slate-300">
				<code>{BIBTEX}</code>
			</pre>
			<Link
				to="/indexed-internet"
				className="block w-fit block w-full max-w-5xl"
			>
				<div
					className="
            bg-white
            duration-100
            border
            border-gray-200
            shadow
            rounded-lg
            hover:bg-gray-100
            p-5
            mt-12
            flex
            gap-2
            text-base
            font-semibold
            leading-tight
            tracking-tight
            max-w-5xl
            w-full
          "
				>
					<ArrowLeftIcon className="size-5 stroke-2 shrink-0 max-lg:-rotate-90" />
					You can start by opening any category from the navigation
				</div>
			</Link>
		</div>
	)
}

export default App
