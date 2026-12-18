// SQL 2: vizeden sonraki ilk bölüm (kaynak: inglizce/SQL/2-1.pdf, 2-2.pdf, 2-3.pdf, "Database Programming with SQL").
// Slaytlar Oracle SQL anlatır ama sınav PostgreSQL ile yapılacak (hoca söyledi): bütün sorgular PostgreSQL'de çalıştırılıp
// sonuç tabloları ona göre yazıldı, Oracle'dan ayrılan yerler "Karıştırma" kutusunda belirtildi.
// Ders numaraları vizeden önceki 2-1, 2-2, 2-3 ile aynı olduğu için id "sql-2-1", ekrandaki ad (label) "SQL 2-1" olur.
// Metinde "SQL 2-1" diye yazılan atıflar bu derslere bağlanır. no: 11 sadece sıralama ve test adresi (#/test/11) içindir.
// sqlcode() sek.js'te tanımlı.

const NULLV = '<span class="null">NULL</span>';

SECTIONS.push({
  no: 11,
  label: 'SQL 2',
  title: 'SELECT ile veri çekmek',
  en: 'Database Programming with SQL, Section 2',
  quizSub: 'SQL Section 2 quiz',
  desc: 'Kolonları birleştirip okunur bir çıktı hazırlamayı, tekrar eden satırları elemeyi ve WHERE ile sadece istediğin satırları getirmeyi öğreneceksin.',
  lessons: [
    // -------------------------------------------------------------- SQL 2-1
    {
      id: 'sql-2-1',
      label: 'SQL 2-1',
      title: 'Kolonlar, karakterler ve satırlar',
      en: 'Columns, Characters, and Rows',
      html: `
${h2('Tablonun yapısına bakmak')}
${term(`Describe table (\\d)`, `Tablonun yapısını göster`, `<p>PostgreSQL’in komut satırı olan psql’de \\d, bir tablonun yapısını gösterir: kolonlarını, veri tiplerini, anahtarlarını ve hangi kolonların boş bırakılabildiğini.</p>`, {
  star: true,
  exam: `Display the structure of a table`,
  more: `<p>Tabloya yeni satır eklemeden önce buna bakarsın, çünkü her kolonun hangi tipte veri kabul ettiğini ve boş bırakılıp bırakılamayacağını bilmen gerekir.</p>`,
})}
${sql(`\\d departments`)}
${dbTable('departments', ['Column', 'Type', 'Nullable'], [
  ['department_id', 'numeric(4,0)', 'not null'],
  ['department_name', 'character varying(30)', 'not null'],
  ['manager_id', 'numeric(6,0)', ''],
  ['location_id', 'numeric(4,0)', ''],
], [], { note: `Her satır, departments tablosunun bir kolonunu anlatır. <b>Nullable</b> altında “not null” yazan iki kolona değer girmek zorundasın; manager_id ile location_id boş bırakılabilir.` })}
${mix('DESCRIBE ve \\d', `Derste gördüğün <b>DESCRIBE</b> (kısaca DESC) Oracle’a özel bir komuttur, PostgreSQL’de hata verir. PostgreSQL’de aynı iş için <b>\\d</b> yazarsın.`)}

${h2('Kolonları birleştirmek')}
<p>Bir sorguda SELECT hangi kolonları, FROM ise hangi tablodan istediğini söyler. Seçtiğin kolonları çıktıda tek kolon hâline de getirebilirsin.</p>
${term(`Concatenation operator (||)`, `Birleştirme operatörü`, `<p>İki dikey çizgi (||), iki yanındaki değerleri uç uca ekleyip tek bir çıktı kolonu yapar; sonuç bir metindir (character string).</p>`, {
  star: true,
  exam: `Links columns to other columns, arithmetic expressions, or constant values to create a character expression`,
  more: `<p>Bir kolonu başka bir kolona, bir hesaplamaya ya da sabit bir değere bağlayabilirsin. Amaç, okunması kolay bir çıktı elde etmektir. Bu iki çizgiye “pipes” da denir. İki yandaki değerlerden en az biri metin olmalıdır; PostgreSQL iki sayıyı || ile birleştirmez.</p>`,
})}
${sql(`SELECT department_id || department_name
FROM departments;`)}
${dbTable('Sonuç', ['?column?'], [['10Administration'], ['20Marketing'], ['50Shipping'], ['60IT'], ['...']], [], {
  note: `Numara ile ad birbirine yapışır, çünkü || araya kendiliğinden boşluk koymaz.`,
})}
<p>Araya boşluk koymak için tek tırnak içinde bir boşluk (${sqlcode(`' '`)}) eklersin:</p>
${sql(`SELECT department_id ||' '||department_name
FROM departments;`)}
${dbTable('Sonuç', ['?column?'], [['10 Administration'], ['20 Marketing'], ['50 Shipping'], ['60 IT'], ['...']], [], {
  note: `Değerler artık ayrı duruyor. Birleştirdiğin kolona ad vermediğin için PostgreSQL başlığa <span class="nobr">?column?</span> yazıyor.`,
})}
${term(`Column alias`, `Kolona takma ad`, `<p>Alias, sonuçtaki kolonun başlığını değiştirir; AS’ten sonra yazdığın ad, <span class="nobr">?column?</span> yerine başlık olur.</p>`, {
  exam: `Rename columns in the query result`,
})}
${sql(`SELECT first_name ||' '||last_name AS "Employee Name"
FROM employees;`)}
${dbTable('Sonuç', ['Employee Name'], [['Ellen Abel'], ['Curtis Davies'], ['Lex De Haan'], ['...']], [], {
  note: `Ad ve soyad tek kolonda birleşti, başlık da AS’ten sonra yazılan Employee Name oldu.`,
})}
${note(`İçinde boşluk ya da büyük harf olan bir başlık istiyorsan alias’ı <b>çift tırnak</b> içine alırsın. Tırnaksız yazdığın ad PostgreSQL’de küçük harfe döner, yani AS Pay yazınca başlık pay olur.`, 'Alias ve çift tırnak')}

${h2('Cümle gibi çıktı')}
${term(`Literal value`, `Sabit değer`, `<p>Literal, sorguya kendi elinle yazdığın sabit bir değerdir (metin, sayı ya da tarih) ve sonuçtaki her satırda aynen tekrar eder.</p>`, {
  star: true,
  exam: `A fixed data value such as a character, number, or date`,
})}
${table(['Literal', 'Nasıl yazılır?'], [
  [sqlcode(`'dollars'`), 'Metinler tek tırnak içinde yazılır.'],
  [sqlcode(`'January 1, 2009'`), 'Tarihler de tek tırnak içinde yazılır.'],
  [sqlcode('1000'), 'Sayılara tırnak gerekmez.'],
])}
<p>Literal’leri kolonlarla birleştirince çıktı bir cümle gibi okunur:</p>
${sql(`SELECT last_name||' has a monthly salary of '||
  salary ||' dollars.' AS Pay
FROM employees;`)}
${dbTable('Sonuç', ['pay'], [
  ['King has a monthly salary of 24000 dollars.'],
  ['Kochhar has a monthly salary of 17000 dollars.'],
  ['De Haan has a monthly salary of 17000 dollars.'],
  ['...'],
], [], {
  note: `İsim ve maaş her satırda değişir, literal olan “has a monthly salary of” ve “dollars.” hep aynı kalır. Tırnakların içindeki boşlukları silersen kelimeler yapışır: Kinghas a monthly salary of24000dollars.`,
})}
<p>Sayıları da literal olarak ekleyebilir, aynı ifadede hesap yapabilirsin. Burada 1 bir literal, ${sqlcode('salary*12')} ise yıllık maaşın hesabıdır:</p>
${sql(`SELECT last_name ||' has a '|| 1 ||' year salary of '||
  salary*12 || ' dollars.' AS Pay
FROM employees;`)}
${dbTable('Sonuç', ['pay'], [
  ['King has a 1 year salary of 288000 dollars.'],
  ['Kochhar has a 1 year salary of 204000 dollars.'],
  ['...'],
], [], { note: `King’in aylık 24000 olan maaşı 12 ile çarpıldığı için 288000 görünür.` })}

${h2('Tekrar eden satırları elemek')}
<p>Sen aksini istemedikçe SQL tekrar eden satırları elemez. Çalışanı olan departmanları listelemek istediğinde aynı numara defalarca gelir:</p>
${sql(`SELECT department_id
FROM employees;`)}
${dbTable('Sonuç', ['department_id'], [['90'], ['90'], ['90'], ['10'], ['110'], ['110'], ['...']], [], {
  note: `Her çalışan için bir satır geldiğinden 90 üç kez, 110 iki kez görünüyor.`,
})}
${term(`DISTINCT`, `Tekrarları ele`, `<p>DISTINCT, sonuçtaki tekrar eden satırları eler ve SELECT’in hemen arkasına yazılmak zorundadır.</p>`, {
  star: true,
  exam: `Used to eliminate duplicate rows`,
})}
${sql(`SELECT DISTINCT department_id
FROM employees;`)}
${dbTable('Sonuç', ['department_id'], [[NULLV], ['90'], ['20'], ['110'], ['80'], ['50'], ['10'], ['60']], [], {
  note: `Artık her departman numarası tek bir kez geliyor. En üstteki NULL, departmanı boş olan çalışandan geliyor.`,
})}
${note(`DISTINCT sadece ilk kolona değil, SELECT’te yazdığın <b>bütün kolonlara</b> birlikte uygulanır. Yani kolonların her farklı birleşimi (every distinct combination) bir kez gelir.`, 'Birden fazla kolon varsa')}
`,
    },

    // -------------------------------------------------------------- SQL 2-2
    {
      id: 'sql-2-2',
      label: 'SQL 2-2',
      title: 'WHERE ile satırları sınırlamak',
      en: 'Limit Rows Selected',
      html: `
${h2('SELECT komutunun parçaları')}
${term(`SELECT statement`, `SELECT komutu`, `<p>SELECT, veritabanından bilgi getirir; bir tablodan veri çekerken en az SELECT ve FROM yazman gerekir, WHERE ise isteğe bağlıdır.</p>`, {
  exam: `Must include at a minimum a SELECT clause and a FROM clause`,
})}
${sql(`SELECT *|{[DISTINCT]
  column|expression [alias], ...}
FROM table
[WHERE condition(s)];`)}
<p>Bu genel yazımda köşeli parantez [ ] “isteğe bağlı”, dikey çizgi | ise “ya da” demektir.</p>

${h2('WHERE')}
${term(`WHERE clause`, `Koşul`, `<p>WHERE, sadece verdiğin koşula uyan satırları getirir ve FROM’un hemen arkasına yazılır.</p>`, {
  star: true,
  exam: `Contains a condition that must be met, and it directly follows the FROM clause`,
  more: `<p>Tablolarda milyonlarca satır olabilir. İhtiyacın olmayan satırları aramak ve getirmek kaynak israfıdır, bu yüzden sonucu sınırlamak önemlidir.</p>`,
})}
<p>Koşulda sırasıyla kolonun adı, karşılaştırma ve karşılaştırılacak değer yazılır:</p>
${sql(`WHERE column_name comparison_condition comparison_value`)}
<p>Aşağıdaki sorguda WHERE yok, o yüzden bütün çalışanlar gelir:</p>
${sql(`SELECT employee_id, first_name, last_name
FROM employees;`)}
${dbTable('Sonuç', ['employee_id', 'first_name', 'last_name'], [
  ['100', 'Steven', 'King'], ['101', 'Neena', 'Kochhar'], ['102', 'Lex', 'De Haan'], ['...', '...', '...'],
], [1], { note: `Koşul olmadığı için bütün satırlar geldi. Renkli satır, birazdan WHERE ile seçeceğin 101 numaralı çalışan.` })}
<p>Sorguya WHERE ekleyince sadece 101 numaralı çalışan kalır:</p>
${sql(`SELECT employee_id, first_name, last_name
FROM employees
WHERE employee_id = 101;`)}
${dbTable('Sonuç', ['employee_id', 'first_name', 'last_name'], [['101', 'Neena', 'Kochhar']], [], {
  note: `Kolonlar aynı kaldı, sadece satır sayısı azaldı.`,
})}
${note(`WHERE içinde <b>alias kullanılamaz</b> (An alias cannot be used in the WHERE clause). Koşula her zaman kolonun gerçek adını yazarsın.`, 'Dikkat')}

${h2('Karşılaştırma operatörleri')}
${term(`Comparison operators`, `Karşılaştırma operatörleri`, `<p>Karşılaştırma operatörleri, WHERE içinde bir ifadeyi başka bir ifadeyle karşılaştırır.</p>`, {
  star: true,
  exam: `Used to compare one expression to another`,
})}
${table(['Operatör', 'İngilizcesi', 'Anlamı'], [
  [sqlcode('='), 'equal to', 'eşit'],
  [sqlcode('&gt;'), 'greater than', 'büyük'],
  [sqlcode('&gt;='), 'greater than or equal to', 'büyük ya da eşit'],
  [sqlcode('&lt;'), 'less than', 'küçük'],
  [sqlcode('&lt;='), 'less than or equal to', 'küçük ya da eşit'],
  [`${sqlcode('&lt;&gt;')} ${sqlcode('!=')}`, 'not equal to', 'eşit değil (ikisi de aynı)'],
])}
${mix('!= ve ^=', `Derste “eşit değil” için gördüğün <b>^=</b> sadece Oracle’da çalışır, PostgreSQL’de hata verir. Sen <b>&lt;&gt;</b> ya da <b>!=</b> yaz.`)}
<p>Mesela 90 numaralı departmanda çalışan herkesi şöyle getirirsin:</p>
${sql(`SELECT employee_id, last_name, department_id
FROM employees
WHERE department_id = 90;`)}
${dbTable('Sonuç', ['employee_id', 'last_name', 'department_id'], [
  ['100', 'King', '90'], ['101', 'Kochhar', '90'], ['102', 'De Haan', '90'],
], [], { note: `Gelen her satırda department_id 90’dır, çünkü koşul bunu istiyor.` })}
<p>Sınır değerin sonuca girip girmediğine dikkat et. Bu sorgu maaşı tam 3000 olanları <b>da</b> getirir, çünkü ${sqlcode('&lt;=')} eşitliği de kapsar:</p>
${sql(`SELECT last_name, salary
FROM employees
WHERE salary <= 3000;`)}

${h2('WHERE içinde metin, tarih ve sayı')}
${term(`Character and date strings`, `Metin ve tarih değerleri`, `<p>WHERE içinde metinler ve tarihler tek tırnak içine alınır, sayılar ise tırnaksız yazılır.</p>`, {
  exam: `Must be enclosed in single quotation marks`,
})}
${sql(`WHERE last_name = 'Taylor'

WHERE job_id = 'IT_PROG'

WHERE hire_date < '01-Jan-2000'

WHERE salary >= 6000`)}
${term(`Case-sensitive`, `Büyük küçük harfe duyarlı`, `<p>Metin aramaları büyük küçük harfe duyarlıdır, yani 'jones' ile 'Jones' aynı şey değildir.</p>`, {
  exam: `All character searches are case-sensitive`,
  more: `<p>UPPER, LOWER ve INITCAP anahtar kelimeleri bu hatadan kaçınmayı kolaylaştırır.</p>`,
})}
<p>employees tablosunda soyadları büyük harfle başlıyor, bu yüzden aşağıdaki koşul hiç satır getirmez:</p>
${sql(`WHERE last_name = 'jones';`)}
<p>Tarihi PostgreSQL’de en güvenli biçimde yıl-ay-gün sırasıyla yazarsın. Derste gördüğün üç harfli ay adı da çalışır. Aşağıdakilerin hepsi aynı gündür:</p>
${table(['Yazım', 'Açıklaması'], [
  [sqlcode(`'1999-03-20'`), 'Yıl, ay, gün sırası. PostgreSQL de sonuçtaki tarihleri böyle gösterir.'],
  [sqlcode(`'20-MAR-1999'`), 'Gün, üç harfli ay adı ve dört basamaklı yıl, araya tire konur.'],
  [sqlcode(`'20/Mar/1999'`), 'Araya eğik çizgi de konabilir, ay adının büyük ya da küçük harfle yazılması fark etmez.'],
], 'nobr-code')}
`,
    },

    // -------------------------------------------------------------- SQL 2-3
    {
      id: 'sql-2-3',
      label: 'SQL 2-3',
      title: 'BETWEEN, IN, LIKE ve IS NULL',
      en: 'Comparison Operators',
      html: `
<p>SQL 2-2’deki =, &lt; ve &gt; işaretlerinin yanında, belli veri gruplarını getirmeyi kolaylaştıran operatörler de vardır.</p>

${h2('Aralık: BETWEEN … AND')}
${term(`BETWEEN … AND`, `Bir aralıktaki değerler`, `<p>BETWEEN, iki sınır arasındaki değerleri getirir; sınırların kendisi de sonuca girer (inclusive) ve küçük olan sınır önce yazılır.</p>`, {
  star: true,
  exam: [
    `Display rows based on a range of values, inclusive of the lower and upper limits`,
    `The lower-limit value must be listed first`,
  ],
})}
${sql(`SELECT last_name, salary
FROM employees
WHERE salary BETWEEN 9000 AND 11000;`)}
${dbTable('Sonuç', ['last_name', 'salary'], [['Zlotkey', '10500'], ['Abel', '11000'], ['Hunold', '9000']], [1, 2], {
  note: `Renkli satırlara bak: Abel tam üst sınırda, Hunold tam alt sınırda, ikisi de sonuçta var.`,
})}
<p>Aynı sonucu iki karşılaştırmayla da alırsın. Aralarında performans farkı yoktur, BETWEEN sadece daha kolay okunur:</p>
${sql(`WHERE salary >= 9000 AND salary <= 11000;`)}

${h2('Liste: IN')}
${term(`IN`, `Bir listedeki değerler`, `<p>IN, değerin parantez içinde verdiğin listede olup olmadığına bakar; bu yüzden adı üyelik koşulu (membership condition) diye de geçer.</p>`, {
  star: true,
  exam: `Test whether a value is in a specified set of values`,
  more: `<p>Mesela numarası 2349, 7354 ya da 4333 olan öğrencileri bulmak için IN kullanırsın.</p>`,
})}
${sql(`SELECT city, state_province, country_id
FROM locations
WHERE country_id IN('UK', 'CA');`)}
${dbTable('Sonuç', ['city', 'state_province', 'country_id'], [['Toronto', 'Ontario', 'CA'], ['Oxford', 'Oxford', 'UK']], [], {
  note: `country_id kolonunda sadece listedeki iki değer, CA ve UK var.`,
})}
<p>IN yerine OR ile bağlanmış koşullar da yazabilirsin. Sonuç aynıdır, ikisi de aynı verimlilikte çalışır:</p>
${sql(`WHERE country_id = 'UK' OR country_id = 'CA';`)}
${mix('BETWEEN ve IN', `<b>BETWEEN 9000 AND 11000</b> aradaki bütün değerleri kapsar. <b>IN(9000, 11000)</b> ise sadece bu iki değeri arar.`)}

${h2('Desen: LIKE')}
${term(`LIKE`, `Desene uyan değerler`, `<p>LIKE, değerin tamamını bilmediğinde bir desene (pattern) uyan satırları getirir; PostgreSQL’de sadece metin kolonlarında çalışır.</p>`, {
  star: true,
  exam: `Allows you to select rows that match a pattern`,
  more: `<p>Mesela bir çalışanın soyadının S ile başladığını biliyorsun ama tamamını hatırlamıyorsun; böyle durumda LIKE kullanırsın.</p>`,
})}
${mix('Oracle’da ve PostgreSQL’de LIKE', `Oracle’da LIKE’ı sayı ve tarih kolonlarında da kullanabilirsin. PostgreSQL’de bu hata verir, önce kolonu metne çevirmen gerekir: <b>salary::text LIKE '9%'</b>.`)}
<p>Deseni yazarken iki joker karakterden (wildcard) yararlanırsın:</p>
${term(`Percent (%)`, `Yüzde işareti`, `<p>% işareti, sıfır ya da daha fazla karakterin yerini tutar, yani orada hiç karakter olmayabilir de.</p>`, {
  star: true,
  exam: `Any sequence of zero or more characters`,
})}
${term(`Underscore (_)`, `Alt çizgi`, `<p>_ işareti, tam olarak bir karakterin yerini tutar.</p>`, {
  star: true,
  exam: `A single character`,
})}
<p>Bu sorguda ilk harf ne olursa olsun, ikinci harf “o” olmalı, sonrası serbesttir:</p>
${sql(`SELECT last_name
FROM employees
WHERE last_name LIKE '_o%';`)}
${dbTable('Sonuç', ['last_name'], [['Kochhar'], ['Lorentz'], ['Mourgos']], [], {
  note: `Üç soyadında da ikinci harf “o”.`,
})}
<p>Sommersmith, Oog, Fong ve Mo da bu desene uyar. Mo’da “o”dan sonra hiç harf yoktur, ama % sıfır karakteri de kabul eder.</p>
${term(`ESCAPE`, `Joker olmadığını belirt`, `<p>Aradığın metnin içinde gerçekten % ya da _ varsa, ESCAPE ile o işaretin joker değil, metnin bir parçası olduğunu söylersin.</p>`, {
  exam: `Indicates that the _ or % is part of the name, not a wildcard value`,
})}
<p>job_id’sinde “_R” geçenleri ararken, alt çizginin önüne koyduğun ters eğik çizgi (\\) onu joker olmaktan çıkarır. Bu iş için \\ yerine istediğin başka bir karakteri de seçebilirsin:</p>
${sql(`SELECT last_name, job_id
FROM employees
WHERE job_id LIKE '%\\_R%' ESCAPE '\\';`)}
<p>Alt çizginin önüne bir şey koymazsan _ yine “herhangi bir karakter” sayılır ve job_id’sinde R geçen herkes gelir:</p>
${sql(`SELECT last_name, job_id
FROM employees
WHERE job_id LIKE '%_R%';`)}
${dbTable('Sonuç (ESCAPE yok)', ['last_name', 'job_id'], [
  ['Abel', 'SA_REP'], ['Davies', 'ST_CLERK'], ['Ernst', 'IT_PROG'], ['Fay', 'MK_REP'], ['Grant', 'SA_REP'],
  ['Higgins', 'AC_MGR'], ['Hunold', 'IT_PROG'], ['King', 'AD_PRES'], ['Lorentz', 'IT_PROG'], ['Matos', 'ST_CLERK'],
  ['Rajs', 'ST_CLERK'], ['Taylor', 'SA_REP'], ['Vargas', 'ST_CLERK'],
], [0, 3, 4, 11], {
  note: `Renkli satırlarda R, alt çizginin hemen arkasında. ESCAPE kullandığında bu listeden sadece onlar kalır.`,
})}
${note(`PostgreSQL’de \\ zaten hazır escape karakteridir, yani sadece \\ kullanacaksan sondaki ESCAPE kısmını yazmasan da olur. Başka bir karakter seçersen ESCAPE ile belirtmen şarttır.`, 'PostgreSQL’de')}

${h2('Boş değer: IS NULL')}
${term(`NULL`, `Bilinmeyen değer`, `<p>NULL; elde olmayan, atanmamış, bilinmeyen ya da o satır için geçerli olmayan değerdir, sıfırla aynı şey değildir.</p>`, {
  star: true,
  exam: `Unavailable, unassigned, unknown, or inapplicable <i>(elde yok, atanmamış, bilinmiyor, geçerli değil)</i>`,
})}
${term(`IS NULL`, `Değeri olmayanlar`, `<p>IS NULL, o kolonda değeri olmayan satırları getirir.</p>`, {
  star: true,
  exam: `Tests for unavailable, unassigned, or unknown data`,
  more: `<p>Mesela telefon numarası kayıtlı olmayan müşterileri bulmak istediğinde işine yarar.</p>`,
})}
${sql(`SELECT last_name, manager_id
FROM employees
WHERE manager_id IS NULL;`)}
${dbTable('Sonuç', ['last_name', 'manager_id'], [['King', NULLV]], [], {
  note: `King şirketin başkanı olduğu için yöneticisi yok, manager_id’si de boş. Sorguyu çalıştırdığında NULL yazısı yerine boş bir hücre görebilirsin.`,
})}
${term(`IS NOT NULL`, `Değeri olanlar`, `<p>IS NOT NULL, o kolonda bir değeri olan satırları getirir.</p>`, {
  star: true,
  exam: `Tests for data that is available in the database`,
})}
${sql(`SELECT last_name, commission_pct
FROM employees
WHERE commission_pct IS NOT NULL;`)}
${dbTable('Sonuç', ['last_name', 'commission_pct'], [['Zlotkey', '0.20'], ['Abel', '0.30'], ['Taylor', '0.20'], ['Grant', '0.15']], [], {
  note: `Gelen herkesin commission_pct kolonunda bir değer var.`,
})}
${mix('IS NULL ve = NULL', `NULL’ı <b>=</b> ya da <b>!=</b> ile karşılaştıramazsın. Böyle yazarsan sorgu hata vermeden çalışır ama hiç satır getirmez, çünkü bilinmeyen bir değere eşit olup olmadığın da bilinemez.`)}
`,
    },
  ],
});
