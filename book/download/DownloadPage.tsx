import { useEffect, useRef } from 'react';
import { useBackdrop } from '../../src/components/Backdrop';
import { photos } from '../../src/data/photos';
import { useGuide, type Progress } from './useGuide';

const FILE = 'Tanzania guide.pdf';
const megabytes = (size: number) => `${Math.round(size / 1e6)} MB`;

function Adding({ done, isOnBreak, total }: Extract<Progress, { step: 'adding' }> & { total: number }) {
  return (
    <>
      <label className="lead" htmlFor="adding">Adding photos: {done} of {total}</label>
      <progress id="adding" value={done} max={total} />
      <p className="sub" role="status">
        {isOnBreak ? 'Wikimedia has asked for a short break. This carries on by itself in a moment.' : 'Keep this page open until it\'s done.'}
      </p>
    </>
  );
}

function Finished({ file, size, missing, onAgain }: Extract<Progress, { step: 'finished' }> & { onAgain: () => void }) {
  const link = useRef<HTMLAnchorElement>(null);
  // Most browsers save it straight away. The button is there for the ones that wait for a tap.
  useEffect(() => { link.current?.click(); }, [file]);
  return (
    <>
      <p className="lead" role="status">Your guide is ready.</p>
      <a className="btn primary" ref={link} href={file} download={FILE}>Save the guide ({megabytes(size)})</a>
      {missing > 0 && (
        <>
          <p>{missing === 1 ? 'One photo' : `${missing} photos`} couldn't be loaded, so there's a small sign in the space instead.</p>
          <button className="btn" onClick={onAgain}>Make it again</button>
        </>
      )}
    </>
  );
}

/** One button, which makes the guide and saves it. */
export function DownloadPage() {
  useBackdrop(photos.sunrise);
  const { printed, progress, make } = useGuide();
  return (
    <main className="screen">
      <header className="head"><h1 className="title">Guide book</h1></header>
      <div className="scroll">
        <div className="panels narrow">
          <section className="glass card">
            {progress.step === 'ready' && (
              <>
                <p className="lead">Things to do and places to eat in Tanzania, in one PDF to read, print or send to someone.</p>
                <button className="btn primary" disabled={!printed} onClick={() => void make()}>Download the guide</button>
                <p className="sub">{printed && `${printed.pages} pages. `}The photos are added as you download it, which takes a minute or two.</p>
              </>
            )}
            {progress.step === 'adding' && <Adding {...progress} total={new Set(printed!.photos.map(({ link }) => link)).size} />}
            {progress.step === 'finished' && <Finished {...progress} onAgain={() => void make()} />}
            {progress.step === 'failed' && (
              <>
                <p className="lead" role="status">The guide couldn't be made.</p>
                <p>Check that you're online, then try again.</p>
                <button className="btn primary" onClick={() => window.location.reload()}>Try again</button>
              </>
            )}
          </section>
          <footer className="glass credit">Photo: {photos.sunrise.alt}. {photos.sunrise.credit}</footer>
        </div>
      </div>
    </main>
  );
}
