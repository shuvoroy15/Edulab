import { ArrowRight, BookOpen, Search, LibraryBig, GraduationCap, Clock3, ShieldCheck, Menu } from 'lucide-react';

const featured = [
  { title: 'The Design of Everyday Things', author: 'Don Norman', category: 'DESIGN & INNOVATION', cover: 'https://covers.openlibrary.org/b/isbn/9780465050659-L.jpg' },
  { title: 'Clean Code', author: 'Robert C. Martin', category: 'COMPUTER SCIENCE', cover: 'https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg' },
  { title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', category: 'PSYCHOLOGY', cover: 'https://covers.openlibrary.org/b/isbn/9780374533557-L.jpg' },
  { title: 'The Pragmatic Programmer', author: 'David Thomas & Andrew Hunt', category: 'SOFTWARE ENGINEERING', cover: 'https://covers.openlibrary.org/b/isbn/9780135957059-L.jpg' },
];

function App() {
  return <div className="min-h-screen bg-[#F7F8FA] text-[#202938]">
    <header className="absolute z-20 w-full border-b border-white/15 text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <a className="flex items-center gap-3" href="#">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#D6A84F] text-[#142B45]"><BookOpen size={22}/></span>
          <span className="font-display text-2xl font-extrabold tracking-tight">edulab<span className="text-[#D6A84F]">.</span></span>
        </a>
        <nav className="hidden items-center gap-9 text-sm font-medium text-white/85 md:flex">
          <a href="#discover" className="hover:text-[#D6A84F]">Discover</a><a href="#collections" className="hover:text-[#D6A84F]">Collections</a><a href="#about" className="hover:text-[#D6A84F]">About</a>
        </nav>
        <div className="hidden items-center gap-3 md:flex"><button className="rounded-full px-5 py-2.5 text-sm font-semibold hover:bg-white/10">Log in</button><button className="rounded-full bg-[#D6A84F] px-5 py-2.5 text-sm font-bold text-[#142B45] hover:bg-[#e5bd70]">Student access <ArrowRight className="ml-2 inline" size={16}/></button></div>
        <button className="md:hidden"><Menu/></button>
      </div>
    </header>

    <section className="hero relative flex min-h-[680px] items-center overflow-hidden bg-[#142B45]">
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,27,45,.96)_0%,rgba(10,27,45,.82)_48%,rgba(10,27,45,.25)_100%)]"/>
      <div className="relative mx-auto w-full max-w-7xl px-6 pb-16 pt-36">
        <div className="max-w-3xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[.18em] text-[#F0D69F]"><span className="h-2 w-2 rounded-full bg-[#D6A84F]"/> The university library, reimagined</div>
          <h1 className="font-display text-5xl font-extrabold leading-[1.08] tracking-tight text-white md:text-7xl">A world of ideas.<br/><span className="text-[#D6A84F]">Within your reach.</span></h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-white/75">Explore knowledge, find your next great read, and make every study moment count with a smarter university library experience.</p>
          <div className="mt-10 flex max-w-2xl flex-col gap-3 rounded-2xl bg-white p-3 shadow-2xl sm:flex-row">
            <div className="flex flex-1 items-center gap-3 px-3"><Search className="text-[#778295]"/><input className="w-full border-0 bg-transparent py-3 text-sm text-[#202938] outline-none placeholder:text-[#9AA3AF]" placeholder="Search by title, author, or ISBN..."/></div>
            <button className="rounded-xl bg-[#142B45] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#244665]">Explore the collection <ArrowRight className="ml-2 inline" size={16}/></button>
          </div>
          <div className="mt-12 flex flex-wrap gap-8 text-sm text-white/75"><span className="flex items-center gap-2"><LibraryBig size={17} className="text-[#D6A84F]"/> Curated collections</span><span className="flex items-center gap-2"><GraduationCap size={18} className="text-[#D6A84F]"/> Built for students</span><span className="flex items-center gap-2"><ShieldCheck size={17} className="text-[#D6A84F]"/> Easy book requests</span></div>
        </div>
      </div>
      <div className="absolute bottom-0 right-0 hidden h-28 w-1/3 border-l border-t border-white/10 bg-white/[.04] backdrop-blur-sm lg:block"><div className="flex h-full items-center justify-around text-white"><div><p className="font-display text-2xl font-bold">Explore</p><p className="text-xs text-white/55">Learn without limits</p></div><Clock3 className="text-[#D6A84F]" size={28}/></div></div>
    </section>

    <section id="discover" className="mx-auto max-w-7xl px-6 py-24">
      <div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#A47B31]">A good place to begin</p><h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-[#142B45] md:text-5xl">Find something remarkable.</h2><p className="mt-4 max-w-xl leading-7 text-[#778295]">A glimpse into the ideas, discoveries, and stories waiting on our shelves.</p></div><a href="#collections" className="text-sm font-bold text-[#142B45] hover:text-[#A47B31]">Browse all books <ArrowRight className="ml-2 inline" size={16}/></a></div>
      <div className="grid grid-cols-2 gap-5 md:grid-cols-4 md:gap-7">{featured.map((book) => <article key={book.title} className="group"><div className="flex aspect-[3/4] items-center justify-center overflow-hidden rounded-2xl bg-[#E9EDF1] p-5 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl"><img src={book.cover} alt={`${book.title} cover`} className="h-full max-w-full object-contain shadow-xl" loading="lazy" onError={(e)=>{e.currentTarget.style.display='none'}}/></div><p className="mt-5 text-[10px] font-bold tracking-[.16em] text-[#A47B31]">{book.category}</p><h3 className="mt-2 font-display text-base font-bold text-[#142B45] md:text-lg">{book.title}</h3><p className="mt-1 text-sm text-[#778295]">{book.author}</p></article>)}</div>
    </section>

    <section id="about" className="bg-[#142B45] px-6 py-20 text-white"><div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 md:items-center"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#D6A84F]">More than a library</p><h2 className="mt-4 font-display text-4xl font-extrabold leading-tight md:text-5xl">Your next chapter<br/>starts here.</h2></div><div><p className="text-lg leading-8 text-white/70">Edulab brings your university library experience into one thoughtful digital space. Discover books, send borrowing requests, and keep track of your learning journey.</p><button className="mt-7 rounded-full bg-[#D6A84F] px-6 py-3 font-bold text-[#142B45]">Discover Edulab <ArrowRight className="ml-2 inline" size={16}/></button></div></div></section>
    <footer className="bg-[#0D2034] px-6 py-8 text-sm text-white/55"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 md:flex-row"><span className="font-display text-lg font-extrabold text-white">edulab<span className="text-[#D6A84F]">.</span></span><span>© {new Date().getFullYear()} Edulab. University Library Management System.</span></div></footer>
  </div>;
}
export default App;
