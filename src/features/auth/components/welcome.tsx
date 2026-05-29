export default function Welcome() {
  return (
    <div className="flex w-full items-center justify-center px-8 absolute top-16">
      <div className="inline-flex" role="img" aria-label="League of Tel">
        <div className="flex items-center">
          <img
            src="/lol-logo.png"
            alt=""
            className="h-20 w-auto shrink-0 object-contain"
            aria-hidden
          />
          <div className="ml-0.5 flex flex-col justify-center pt-5 leading-none">
            <span className="text-lol-gold text-[3.05rem] font-bold uppercase tracking-[0.06em]">
              EAGUE
            </span>
            <span className="text-lol-gold ml-5 text-[1.2rem] font-bold uppercase tracking-[0.42em]">
              OF TEL
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
