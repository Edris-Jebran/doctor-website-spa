import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { SITE_URL, pathForLang } from '../seo/pageMeta';
import useCopy from '../utils/useCopy';
import Icon from './Icon';

export default function ShareClinic({ clinic }) {
  const { lang, content: { ui } } = useLanguage();
  const [status, copy] = useCopy();
  const [manual, setManual] = useState(false);
  const url = SITE_URL + pathForLang(lang) + '#locations';
  const text = clinic.name + '\n' + clinic.address;
  const directions = text + '\n' + url;

  const share = async () => {
    setManual(false);
    if (navigator.share) {
      try {
        await navigator.share({ title: clinic.name, text, url });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    const copied = await copy(directions);
    if (!copied) setManual(true);
  };

  return (
    <>
      <button type="button" className="text-link share-clinic" onClick={share}>
        <Icon name="share" />{ui.locations.share}
      </button>
      <div role="status" className="share-status">
        {status === 'copied' && ui.locations.shareCopied}
        {manual && (
          <label>
            {ui.copyFailed}
            <textarea readOnly rows={3} value={directions} onFocus={(event) => event.target.select()} />
          </label>
        )}
      </div>
    </>
  );
}
