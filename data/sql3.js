// SQL 3: koşulları birleştirmek, sıralamak, fonksiyonlara giriş (kaynak: inglizce/SQL/3-1.pdf, 3-2.pdf, 3-3.pdf).
// Kurallar sql2.js ile aynı: her şey PostgreSQL'e göre, sonuç tabloları gerçek PostgreSQL çıktısıyla karşılaştırıldı.
// sqlcode() sek.js'te tanımlı. no: 12 sadece sıralama ve test adresi (#/test/12) içindir.

// Fonksiyon kutusu: soldan giren oklar, ortada kutu, sağdan çıkan tek ok
const fnBox = (lines, input, output, arrows = 1) => {
  const y = 38, ys = arrows === 1 ? [y] : [y - 18, y, y + 18];
  const arrow = (x1, x2, yy) => `<path class="ch-line" d="M${x1} ${yy}H${x2}M${x2 - 7} ${yy - 4}L${x2} ${yy}L${x2 - 7} ${yy + 4}"/>`;
  return `<svg class="fn-box" viewBox="0 0 340 76" role="img" aria-label="${input} girer, ${lines.join(' ')}, ${output} çıkar">
    <text class="ch-t" x="76" y="${y}" dy=".35em" text-anchor="end">${input}</text>
    ${ys.map(v => arrow(84, 118, v)).join('')}
    <rect class="ch-ent" x="120" y="10" width="110" height="56" rx="3"/>
    ${lines.map((t, i) => `<text class="ch-t e" x="175" y="${y + (i - (lines.length - 1) / 2) * 16}" dy=".35em" text-anchor="middle">${t}</text>`).join('')}
    ${arrow(232, 266, y)}
    <text class="ch-t" x="274" y="${y}" dy=".35em">${output}</text>
  </svg>`;
};

SECTIONS.push({
  no: 12,
  label: 'SQL 3',
  title: 'Koşullar, sıralama ve fonksiyonlar',
  en: 'Database Programming with SQL, Section 3',
  quizSub: 'SQL Section 3 quiz',
  desc: 'Birden fazla koşulu AND, OR ve NOT ile bağlamayı, sonucu ORDER BY ile sıralamayı ve SQL’deki iki fonksiyon türünü öğreneceksin.',
  lessons: [
    // -------------------------------------------------------------- SQL 3-1
    {
      id: 'sql-3-1',
      label: 'SQL 3-1',
      title: 'AND, OR, NOT ve öncelik sırası',
      en: 'Logical Comparisons and Precedence Rules',
      html: `
${h2('Birden fazla koşul')}
${term(`Logical operators`, `Mantıksal operatörler`, `<p>AND, OR ve NOT, WHERE’deki koşulların sonucunu tek bir sonuca indirir; satır ancak bu son sonuç doğruysa (TRUE) gelir.</p>`, {
  exam: `Combines the results of two or more conditions to produce a single result`,
})}
${term(`AND`, `Ve`, `<p>AND, sadece iki koşulu birden sağlayan satırları getirir.</p>`, {
  star: true,
  exam: `Returns TRUE if both conditions are true`,
  more: `<p>Konsere gitmek gibi düşün: hem biletin hem de oraya gidecek aracın olmalı. Biri eksikse gidemezsin.</p>`,
})}
${sql(`SELECT last_name, department_id, salary
FROM employees
WHERE department_id > 50 AND salary > 12000;`)}
${dbTable('Sonuç', ['last_name', 'department_id', 'salary'], [['King', '90', '24000'], ['Kochhar', '90', '17000'], ['De Haan', '90', '17000']], [], {
  note: `Üç satırda da departman numarası 50’den, maaş da 12000’den büyük.`,
})}
<p>Koşullar farklı türden de olabilir. Bu sorgu, 1 Ocak 1998’den sonra işe girmiş ve job_id’si SA ile başlayan çalışanları getirir:</p>
${sql(`SELECT last_name, hire_date, job_id
FROM employees
WHERE hire_date > '01-Jan-1998' AND job_id LIKE 'SA%';`)}
${dbTable('Sonuç', ['last_name', 'hire_date', 'job_id'], [['Zlotkey', '2000-01-29', 'SA_MAN'], ['Taylor', '1998-03-24', 'SA_REP'], ['Grant', '1999-05-24', 'SA_REP']], [], {
  note: `Tarihi sorguda '01-Jan-1998' diye yazsan da PostgreSQL sonuçta yıl-ay-gün sırasıyla gösterir.`,
})}
${term(`OR`, `Veya`, `<p>OR, koşullardan en az birini sağlayan satırları getirir.</p>`, {
  star: true,
  exam: `Returns TRUE if either condition is true`,
  more: `<p>Bir iş yerinde devamsızlığı olmayan <b>ya da</b> aylık satış hedefini tutturan herkese zam yapıldığını düşün. İkisinden biri yeterlidir.</p>`,
})}
${sql(`SELECT department_name, manager_id, location_id
FROM departments
WHERE location_id = 2500 OR manager_id = 124;`)}
${dbTable('Sonuç', ['department_name', 'manager_id', 'location_id'], [['Shipping', '124', '1500'], ['Sales', '149', '2500']], [], {
  note: `Shipping, manager_id’si 124 olduğu için; Sales ise location_id’si 2500 olduğu için geldi. Hiçbiri iki koşulu birden sağlamıyor.`,
})}
${term(`NOT`, `Değil`, `<p>NOT, koşulu tersine çevirir, yani koşulu sağlamayan satırları getirir.</p>`, {
  star: true,
  exam: `Returns TRUE if the condition is false`,
})}
${sql(`SELECT department_name, location_id
FROM departments
WHERE location_id NOT IN (1700, 1800);`)}
${dbTable('Sonuç', ['department_name', 'location_id'], [['Shipping', '1500'], ['IT', '1400'], ['Sales', '2500']], [], {
  note: `location_id’si 1700 ya da 1800 olan departmanlar listede yok.`,
})}

${h2('Hangisi önce çalışır?')}
${term(`Precedence rules`, `Öncelik kuralları`, `<p>Bir sorguda birden fazla operatör varsa SQL onları belli bir sırayla değerlendirir; en çok işine yarayacak kural, AND’in OR’dan önce çalışmasıdır.</p>`, {
  star: true,
  exam: `The AND operator is evaluated before the OR operator`,
})}
${table(['Sıra', 'Operatör'], [
  ['1', `Aritmetik işlemler: ${sqlcode('*')} ${sqlcode('/')} ${sqlcode('+')} ${sqlcode('-')}`],
  ['2', `Birleştirme: ${sqlcode('||')}`],
  ['3', '(NOT) BETWEEN, (NOT) IN, (NOT) LIKE'],
  ['4', `Karşılaştırma: ${sqlcode('&lt;')} ${sqlcode('&lt;=')} ${sqlcode('&gt;')} ${sqlcode('&gt;=')} ${sqlcode('=')} ${sqlcode('&lt;&gt;')}`],
  ['5', 'IS NULL, IS NOT NULL'],
  ['6', '<b>NOT</b>'],
  ['7', '<b>AND</b>'],
  ['8', '<b>OR</b>'],
])}
${mix('Oracle’daki ve PostgreSQL’deki sıra', `Derste gördüğün Oracle sırasında karşılaştırma işaretleri 3., IS NULL, LIKE ve IN 4., BETWEEN ise 5. sıradaydı. PostgreSQL’de yukarıdaki sıra geçerlidir. Baştaki aritmetik ve birleştirme ile sondaki <b>NOT, AND, OR</b> ikisinde de aynı yerdedir.`)}
<p>Bu sorguda AND ile OR birlikte kullanılıyor:</p>
${sql(`SELECT last_name||' '||salary*1.05 AS "Employee Raise",
  department_id, first_name
FROM employees
WHERE department_id IN(50,80) AND first_name LIKE 'C%'
  OR last_name LIKE '%s%';`)}
${dbTable('Sonuç', ['Employee Raise', 'department_id', 'first_name'], [
  ['Higgins 12600.00', '110', 'Shelley'], ['Mourgos 6090.00', '50', 'Kevin'], ['Rajs 3675.00', '50', 'Trenna'], ['Davies 3255.00', '50', 'Curtis'],
  ['Matos 2730.00', '50', 'Randall'], ['Vargas 2625.00', '50', 'Peter'], ['Ernst 6300.00', '60', 'Bruce'], ['Hartstein 13650.00', '20', 'Michael'],
], [3], {
  note: `Önce AND çalışır ve 50 ya da 80 numaralı departmanda olup adı C ile başlayanı, yani renkli satırdaki Curtis Davies’i bulur. Sonra OR, departmanı ne olursa olsun soyadında “s” geçen herkesi ekler.`,
})}
<p>Aynı sorgudaki AND ile OR’un yerini değiştirirsen sonuç da değişir. AND yine önce çalıştığı için artık 50 ve 80’de çalışan <b>herkes</b> gelir; diğer departmanlardan ise sadece adı C ile başlayan ve soyadında “s” geçenler gelir:</p>
${sql(`WHERE department_id IN(50,80)
  OR first_name LIKE 'C%' AND last_name LIKE '%s%';`)}
${term(`Parentheses ( )`, `Parantez`, `<p>Parantez içindeki koşul her zaman önce değerlendirilir, yani sırayı değiştirmek istediğinde parantez kullanırsın.</p>`, {
  star: true,
  exam: `Adding parentheses changes the way the WHERE clause is evaluated, and the rows returned`,
})}
${sql(`WHERE (department_id IN(50,80) OR first_name LIKE 'C%')
  AND last_name LIKE '%s%';`)}
<p>Burada önce parantezin içi seçilir, sonra bu kişilerden sadece soyadında “s” geçenler kalır. Yukarıdaki tabloda olan Higgins, Ernst ve Hartstein artık gelmez, çünkü hiçbiri parantezdeki koşulu sağlamıyor.</p>
`,
    },

    // -------------------------------------------------------------- SQL 3-2
    {
      id: 'sql-3-2',
      label: 'SQL 3-2',
      title: 'ORDER BY ile sıralamak',
      en: 'Sorting Rows',
      html: `
${h2('Sonucu sıralamak')}
${term(`ORDER BY clause`, `Sıralama`, `<p>ORDER BY, sonuçtaki satırları sıralar ve SELECT, FROM ve WHERE’den sonra, komutun en sonuna yazılır.</p>`, {
  star: true,
  exam: `The ORDER BY clause must be the last clause of the SQL statement`,
})}
${term(`Ascending (ASC)`, `Artan sıra`, `<p>Artan sıra varsayılandır, yani yön yazmazsan sonuç küçükten büyüğe sıralanır; istersen ASC yazarak da belirtebilirsin.</p>`, {
  star: true,
  exam: `The default sort order is ascending`,
})}
${sql(`SELECT last_name, hire_date
FROM employees
ORDER BY hire_date;`)}
${dbTable('Sonuç', ['last_name', 'hire_date'], [['King', '1987-06-17'], ['Whalen', '1987-09-17'], ['Kochhar', '1989-09-21'], ['Hunold', '1990-01-03'], ['...', '...']], [], {
  note: `Yön yazılmadığı için en eski tarih en üstte.`,
})}
${term(`Descending (DESC)`, `Azalan sıra`, `<p>Kolon adından sonra DESC yazarsan sıra tersine döner ve sonuç büyükten küçüğe gelir.</p>`, {
  star: true,
  exam: `Reverse the default order by specifying the DESC keyword after the column name`,
})}
${sql(`SELECT last_name, hire_date
FROM employees
ORDER BY hire_date DESC;`)}
${dbTable('Sonuç', ['last_name', 'hire_date'], [['Zlotkey', '2000-01-29'], ['Mourgos', '1999-11-16'], ['Grant', '1999-05-24'], ['Lorentz', '1999-02-07'], ['...', '...']], [], {
  note: `Bu kez en yeni tarih en üstte.`,
})}
${table(['Değer', 'Artan sırada (ASC)', 'Azalan sırada (DESC)'], [
  ['Sayı', 'Küçükten büyüğe', 'Büyükten küçüğe'],
  ['Tarih', 'Eskiden yeniye', 'Yeniden eskiye'],
  ['Metin', 'A’dan Z’ye', 'Z’den A’ya'],
  ['NULL', '<b>En sonda</b>', '<b>En başta</b>'],
])}
${mix('ORDER BY’daki DESC ve DESCRIBE', `ORDER BY’daki <b>DESC</b>, descending’in kısaltmasıdır ve PostgreSQL’de çalışır. SQL 2-1’deki, tablonun yapısını gösteren <b>DESC</b> ise Oracle’ın DESCRIBE komutudur ve çalışmaz.`)}
${term(`NULLS FIRST / NULLS LAST`, `NULL’ların yeri`, `<p>NULL’ların nerede duracağını kendin seçmek istersen ORDER BY’ın en sonuna, kolon adından sonra NULLS FIRST (en başta) ya da NULLS LAST (en sonda) yazarsın.</p>`, {
  star: true,
  exam: `Specifies that NULL values should be returned before / after non-NULL values`,
})}
${sql(`SELECT last_name, hire_date, department_id
FROM employees
ORDER BY department_id NULLS LAST;`)}

${h2('Neye göre sıralayabilirsin?')}
<p>Kolonun adı yerine <b>alias’ını</b> da yazabilirsin:</p>
${sql(`SELECT last_name, hire_date AS "Date Started"
FROM employees
ORDER BY "Date Started";`)}
${dbTable('Sonuç', ['last_name', 'Date Started'], [['King', '1987-06-17'], ['Whalen', '1987-09-17'], ['Kochhar', '1989-09-21'], ['...', '...']], [], {
  note: `Alias boşluk ve büyük harf içerdiği için ORDER BY’da da çift tırnakla, aynen yazıldı.`,
})}
<p>Sıralamak istediğin kolon <b>SELECT’te olmak zorunda değildir</b>. Bu sorgu last_name’e göre sıralar, ama onu göstermez:</p>
${sql(`SELECT employee_id, first_name
FROM employees
WHERE employee_id < 105
ORDER BY last_name;`)}
${dbTable('Sonuç', ['employee_id', 'first_name'], [['102', 'Lex'], ['104', 'Bruce'], ['103', 'Alexander'], ['100', 'Steven'], ['101', 'Neena']], [], {
  note: `İki kolon da sıralı görünmüyor, çünkü sıralama burada olmayan soyadlarına göre: De Haan, Ernst, Hunold, King, Kochhar.`,
})}
${more(`<p>Göstermediğin bir kolona göre sıralarken sonucu kontrol etmek zordur. Önce o kolonu da SELECT’e yazıp sıralamanın doğru olduğunu görür, sonra SELECT’ten çıkarırsın.</p>`)}

${h2('Birden fazla kolona göre sıralamak')}
${term(`Sorting with multiple columns`, `Çok kolonlu sıralama`, `<p>Kolonları virgülle ayırarak istediğin kadar kolona göre sıralayabilirsin; önce ilk kolona bakılır, ilk kolonu aynı olan satırlar ikinciye göre dizilir.</p>`, {
  star: true,
  exam: `Separate the column names using commas`,
})}
${sql(`SELECT department_id, last_name
FROM employees
WHERE department_id <= 50
ORDER BY department_id, last_name;`)}
${dbTable('Sonuç', ['department_id', 'last_name'], [['10', 'Whalen'], ['20', 'Fay'], ['20', 'Hartstein'], ['50', 'Davies'], ['50', 'Matos'], ['50', 'Mourgos'], ['50', 'Rajs'], ['50', 'Vargas']], [], {
  note: `Departmanlar küçükten büyüğe gidiyor, her departmanın içinde de soyadları A’dan Z’ye dizili.`,
})}
<p>DESC sadece hemen önündeki kolonu etkiler. Burada departmanlar ters döner, soyadları A’dan Z’ye kalır:</p>
${sql(`SELECT department_id, last_name
FROM employees
WHERE department_id <= 50
ORDER BY department_id DESC, last_name;`)}
${dbTable('Sonuç', ['department_id', 'last_name'], [['50', 'Davies'], ['50', 'Matos'], ['50', 'Mourgos'], ['50', 'Rajs'], ['50', 'Vargas'], ['20', 'Fay'], ['20', 'Hartstein'], ['10', 'Whalen']], [], {
  note: `Bu kez 50 en üstte, ama 50’nin içinde sıra yine Davies ile başlıyor.`,
})}

${h2('Komutun çalışma sırası')}
${term(`Order of execution`, `Çalışma sırası`, `<p>Komutu yazmaya SELECT’le başlarsın, ama çalışırken önce FROM, sonra WHERE, sonra SELECT, en son ORDER BY işlenir.</p>`, {
  star: true,
  exam: `FROM, WHERE, SELECT, ORDER BY`,
})}
${steps([
  ['FROM', 'Verinin bulunduğu tabloyu bulur.'],
  ['WHERE', 'Gelecek satırları sınırlar.'],
  ['SELECT', 'Kalan satırlardan istediğin kolonları seçer.'],
  ['ORDER BY', 'Sonucu sıralar.'],
])}
${mix('WHERE’de ve ORDER BY’da alias', `Alias SELECT’te verilir. <b>ORDER BY</b> ondan sonra çalıştığı için alias’ı tanır, <b>WHERE</b> ise ondan önce çalıştığı için tanımaz.`)}
`,
    },

    // -------------------------------------------------------------- SQL 3-3
    {
      id: 'sql-3-3',
      label: 'SQL 3-3',
      title: 'Fonksiyonlara giriş',
      en: 'Introduction to Functions',
      html: `
${h2('Fonksiyon nedir?')}
${term(`Function`, `Fonksiyon`, `<p>Fonksiyon, bir değer ya da kolon üzerinde işlem yapıp farklı bir çıktı üreten küçük bir programdır.</p>`, {
  star: true,
  exam: `Small programs that perform an action on a value or column and produce something different as output`,
})}
${term(`Argument`, `Fonksiyonun girdisi`, `<p>Fonksiyona verdiğin girdiye argument denir.</p>`, {
  star: true,
  exam: `Input into a function is referred to as an argument`,
  more: `<p>Argument sabit bir değer, bir değişken, bir kolon adı ya da bir ifade olabilir.</p>`,
})}
${figure(fnBox(['Function'], 'Argument', 'Output') + fnBox(['Drink', 'machine'], 'Money', 'Drink'), '', `Fonksiyon bir içecek makinesi gibi çalışır. Makineye para (money) girer, makine işini yapar ve içecek (drink) çıkar; fonksiyona da argument girer, çıktı (output) çıkar.`)}

${h2('İki tür fonksiyon')}
${term(`Single-row function`, `Tek satır fonksiyonu`, `<p>Tek satır fonksiyonu her satır için ayrı çalışır ve satır başına bir sonuç verir, yani 12 satıra uygularsan 12 sonuç alırsın.</p>`, {
  star: true,
  exam: `Operates on single rows only and returns one result per row`,
})}
${term(`Multiple-row (group) function`, `Çok satır ya da grup fonksiyonu`, `<p>Çok satır fonksiyonu birçok satırı birlikte alır ve her satır grubu için tek bir sonuç verir.</p>`, {
  star: true,
  exam: `Takes many rows as input, and returns a single value as output`,
  more: `<p>Verdiğin satırlar tablonun tamamı da olabilir, tablonun daha küçük gruplara bölünmüş hâli de.</p>`,
})}
${figure(fnBox(['Single-row', 'functions'], '1 row', '1 result') + fnBox(['Multiple-row', 'functions'], 'Many rows', '1 result', 3), '', `Soldaki oklara bak: single-row fonksiyona tek satır girer, multiple-row fonksiyona birçok satır birlikte girer. İkisinden de tek sonuç çıkar.`)}
${note(`Multiple-row fonksiyonlara <b>group functions</b> da denir. PostgreSQL’deki adları ise <b>aggregate functions</b>’tır.`, 'Aynı şeyin diğer adları')}
<p>En bilinen üç grup fonksiyonu şunlardır:</p>
${table(['Fonksiyon', 'Ne bulur?', 'İngilizcesi'], [
  [sqlcode('MAX'), 'Gruptaki en büyük değeri', 'the highest value in a group of rows'],
  [sqlcode('MIN'), 'Gruptaki en küçük değeri', 'the lowest value in a group of rows'],
  [sqlcode('AVG'), 'Gruptaki değerlerin ortalamasını', 'the average value in a group of rows'],
])}

${h2('Tek satır fonksiyonları ne yapar?')}
<p>Tek satır fonksiyonlarının beş türü vardır: character, number, date, conversion ve general. İlk dördünün yaptığı işler şöyle:</p>
${table(['Tür', 'Örnek iş'], [
  ['<b>Character</b> (metin)', 'Büyük harfli bir metni küçük harfe çevirmek'],
  ['<b>Number</b> (sayı)', 'Bir sayıyı istediğin basamağa yuvarlamak'],
  ['<b>Date</b> (tarih)', 'Tarihi standart bir biçimde göstermek'],
  ['<b>Conversion</b> (dönüştürme)', 'Metni sayıya ya da tarihe çevirmek'],
])}
<p>Bu fonksiyonların ortak özellikleri de şunlar:</p>
<ul>
  <li>Bir ya da daha fazla argument alır, tek bir değer döndürür.</li>
  <li>Sonucun veri tipi, verdiğin değerin tipinden farklı olabilir (can modify the data type).</li>
  <li>İç içe yazılabilir (can be nested).</li>
  <li>SELECT, WHERE ve ORDER BY içinde kullanılabilir.</li>
</ul>
`,
    },
  ],
});
