// src/utils/unicodeToBamini.js

const unicodeToBamini = (unicodeText) => {
    if (!unicodeText) return '';
    
    // Define the Unicode to Bamini mapping
    const unicodeMap = {
        'அ': 'm', 'ஆ': 'M', 'இ': 'fp', 'ஈ': 'Fp', 'உ': 'T', 'ஊ': 'U',
        'எ': 'v', 'ஏ': 'V', 'ஐ': 'I', 'ஒ': 'b', 'ஓ': 'B', 'ஔ': 'x',
        'க': 'Nfh', 'கா': 'Nfho', 'கி': 'Nfp', 'கீ': 'Nfpo', 'கு': 'NfT', 'கூ': 'NfU',
        'கே': 'Nfv', 'கை': 'NfI', 'கொ': 'Nfb', 'கோ': 'NfB',
        'ச': 'rh', 'சா': 'Rk', 'சி': 'Rkp', 'சீ': 'RkP', 'சு': 'RkT', 'சூ': 'RkU',
        'சே': 'Rkv', 'சை': 'RkI', 'சொ': 'Rkb', 'சோ': 'RkB',
        'ஞ': 'Qh', 'ஞா': 'Qk', 'ஞி': 'Qp', 'ஞீ': 'QP', 'ஞு': 'QT', 'ஞூ': 'QU',
        'ஞெ': 'Qv', 'ஞே': 'QV', 'ஞை': 'QI', 'ஞொ': 'Qb', 'ஞோ': 'QB',
        'ட': 'lh', 'டா': 'Lk', 'டி': 'Lp', 'டீ': 'LP', 'டு': 'LT', 'டூ': 'LU',
        'டே': 'Lv', 'டை': 'LI', 'டொ': 'Lb', 'டோ': 'LB',
        'ண': 'zh', 'ணா': 'Zk', 'ணி': 'Zp', 'ணீ': 'ZP', 'ணு': 'ZT', 'ணூ': 'ZU',
        'ணெ': 'Zv', 'ணே': 'ZV', 'ணை': 'ZI', 'ணொ': 'Zb', 'ணோ': 'ZB',
        'த': 'j', 'தா': 'J', 'தி': 'jp', 'தீ': 'Jp', 'து': 'Tj', 'தூ': 'Uj',
        'தெ': 'jv', 'தே': 'Jv', 'தை': 'ji', 'தொ': 'jb', 'தோ': 'Jb',
        'ந': 'eh', 'நா': 'Ek', 'நி': 'Ep', 'னீ': 'EP', 'நு': 'ET', 'நூ': 'EU',
        'நெ': 'Ev', 'நே': 'EV', 'நை': 'EI', 'நொ': 'Eb', 'நோ': 'EB',
        'ப': 'gh', 'பா': 'Gk', 'பி': 'Gp', 'பீ': 'GP', 'பு': 'GT', 'பூ': 'GU',
        'பெ': 'Gv', 'பே': 'GV', 'பை': 'GI', 'பொ': 'Gb', 'போ': 'GB',
        'ம': 'kh', 'மா': 'Mk', 'மி': 'Mkp', 'மீ': 'MkpP', 'மு': 'MkT', 'மூ': 'MkU',
        'மெ': 'Mkv', 'மே': 'MkV', 'மை': 'MkI', 'மொ': 'Mkb', 'மோ': 'MkB',
        'ய': 'ah', 'யா': 'Ak', 'யி': 'Ap', 'யீ': 'AP', 'யு': 'AT', 'யூ': 'AU',
        'யெ': 'Av', 'யே': 'AV', 'யை': 'AI', 'யொ': 'Ab', 'யோ': 'AB',
        'ர': 'uh', 'ரா': 'Uk', 'ரி': 'Up', 'ரீ': 'UP', 'ரு': 'UT', 'ரூ': 'UU',
        'ரெ': 'Uv', 'ரே': 'UV', 'ரை': 'UI', 'ரொ': 'Ub', 'ரோ': 'UB',
        'ல': 'n', 'லா': 'N', 'லி': 'gp', 'லீ': 'Gp', 'லு': 'Tgp', 'லூ': 'Ugp',
        'லெ': 'ev', 'லே': 'Ev', 'லை': 'ei', 'லொ': 'eb', 'லோ': 'Eb',
        'ள': 'sh', 'ளா': 'Sk', 'ளி': 'Sp', 'ளீ': 'SP', 'ளு': 'ST', 'ளூ': 'SU',
        'ளெ': 'Sv', 'ளே': 'SV', 'ளை': 'SI', 'ளொ': 'Sb', 'ளோ': 'SB',
        'வ': 'th', 'வா': 'Tk', 'வி': 'Tp', 'வீ': 'TP', 'வு': 'TT', 'வூ': 'TU',
        'வெ': 'Tv', 'வே': 'TV', 'வை': 'TI', 'வொ': 'Tb', 'வோ': 'TB',
        'ழ': 'wh', 'ழா': 'Wk', 'ழி': 'Wp', 'ழீ': 'WP', 'ழு': 'WT', 'ழூ': 'WU',
        'ழெ': 'Wv', 'ழே': 'WV', 'ழை': 'WI', 'ழொ': 'Wb', 'ழோ': 'WB',
        'ற': 'w', 'றா': 'W', 'றி': 'wp', 'றீ': 'Wp', 'று': 'Wt', 'றூ': 'WtU',
        'றெ': 'wv', 'றே': 'Wv', 'றை': 'wi', 'றொ': 'wb', 'றோ': 'Wb',
        'ன': 'ndh', 'னா': 'nDh', 'னி': 'nDk', 'னு': 'nDT', 'னூ': 'nDU',
        'னெ': 'nDv', 'னே': 'nDV', 'னை': 'nDI', 'னொ': 'nDb', 'னோ': 'nDB',
        'க்': 'f;', 'ங்': 'q;', 'ச்': 'Nfh;', 'ஞ்': 'NfQ;', 'ட்': 'Nflh;', 'ண்': 'zh;',
        'த்': 'Nj;', 'ந்': 'eh;', 'ப்': 'g;', 'ம்': 'k;', 'ய்': 'a;', 'ர்': 'ru;',
        'ல்': 'y;', 'வ்': 't;', 'ழ்': 't;h', 'ள்': 't;n', 'ற்': 't;w', 'ன்': 't;n',
        '.': '.', ',': ',', '?': '?', '!': '!', ' ': ' '
    };
    
    // Simple replacement logic (can be expanded for more complex grammar rules)
    let baminifiedText = '';
    let i = 0;
    while (i < unicodeText.length) {
        let foundMatch = false;
        // Check for two-character Unicode combos first
        if (i + 1 < unicodeText.length) {
            const twoChar = unicodeText.substring(i, i + 2);
            if (unicodeMap[twoChar]) {
                baminifiedText += unicodeMap[twoChar];
                i += 2;
                foundMatch = true;
            }
        }
        // Then check for single characters
        if (!foundMatch) {
            const oneChar = unicodeText[i];
            if (unicodeMap[oneChar]) {
                baminifiedText += unicodeMap[oneChar];
            } else {
                baminifiedText += oneChar; // Keep characters without a mapping
            }
            i++;
        }
    }
    return baminifiedText;
};

export default unicodeToBamini;