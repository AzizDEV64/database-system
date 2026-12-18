// SQL 4: tek satır fonksiyonları (kaynak: inglizce/SQL/4-1.pdf; 4-2, 4-3 gelince bu bölüme eklenir).
// Kurallar sql2.js ile aynı: her şey PostgreSQL'e göre, sonuç tabloları gerçek PostgreSQL çıktısıyla karşılaştırıldı.
// PostgreSQL'de DUAL ve INSTR yok, REPLACE üç argüman ister; bunlar "Karıştırma" kutusunda söylenir.
// sqlcode() sek.js'te tanımlı. no: 13 sadece sıralama ve test adresi (#/test/13) içindir.

SECTIONS.push({
  no: 13,
  label: 'SQL 4',
  title: 'Tek satır fonksiyonları',
  en: 'Database Programming with SQL, Section 4',
  quizSub: 'SQL Section 4 quiz',
  desc: 'Metinlerin büyük küçük harfini değiştirmeyi; metinleri birleştirmeyi, parçalamayı, uzunluğunu bulmayı, doldurmayı, kırpmayı ve içindeki harfleri değiştirmeyi öğreneceksin.',
  lessons: [
    // -------------------------------------------------------------- SQL 4-1
    {
      id: 'sql-4-1',
      label: 'SQL 4-1',
      title: 'Büyük küçük harf ve metin fonksiyonları',
      en: 'Case and Character Manipulation',
      html: `
${h2('Tablosuz SELECT')}
${term(`DUAL`, `Oracle’ın deneme tablosu`, `<p>DUAL, Oracle’da tek satırı ve tek kolonu olan bir tablodur; bir tabloya bağlı olmayan bir hesabı ya da fonksiyonu denemek için FROM’a yazılır.</p>`, {
  exam: `Used to create SELECT statements and execute functions not directly related to a specific database table`,
})}
${mix('DUAL ve PostgreSQL', `PostgreSQL’de DUAL diye bir tablo yoktur, ${sqlcode('FROM DUAL')} yazarsan hata alırsın. Bir tabloya ihtiyacın yoksa FROM’u hiç yazmazsın.`)}
${sql(`SELECT (319/29) + 12;`)}
${dbTable('Sonuç', ['?column?'], [['23']], [], {
  note: `23 hiçbir tabloda yok, hesabın sonucu. Sonuç tek satırdır.`,
})}
<p>Bu dersteki fonksiyonları da böyle, tablosuz bir SELECT ile deneyeceksin. Fonksiyonları SELECT, WHERE ve ORDER BY içinde kullanabilirsin.</p>

${h2('Büyük küçük harf fonksiyonları')}
<p>Veritabanı açısından 'V' ile 'v' aynı karakter değildir. Verinin tabloda büyük harfle mi, küçük harfle mi saklandığını bilmiyorsan bu fonksiyonlar işini kurtarır.</p>
${term(`LOWER`, `Küçük harfe çevir`, `<p>LOWER(kolon ya da ifade), harfleri küçük harfe çevirir.</p>`, {
  star: true,
  exam: `Converts alpha characters to lower-case`,
})}
${sql(`SELECT last_name
FROM employees
WHERE LOWER(last_name) = 'abel';`)}
${term(`UPPER`, `Büyük harfe çevir`, `<p>UPPER(kolon ya da ifade), harfleri büyük harfe çevirir.</p>`, {
  star: true,
  exam: `Converts alpha characters to upper-case`,
})}
${sql(`SELECT last_name
FROM employees
WHERE UPPER(last_name) = 'ABEL';`)}
${term(`INITCAP`, `Baş harfleri büyüt`, `<p>INITCAP(kolon ya da ifade), her kelimenin ilk harfini büyük, kalanını küçük yapar.</p>`, {
  star: true,
  exam: `Converts alpha character values to uppercase for the first letter of each word`,
})}
${sql(`SELECT last_name
FROM employees
WHERE INITCAP(last_name) = 'Abel';`)}
${dbTable('Sonuç', ['last_name'], [['Abel']], [], {
  note: `Üç sorgu da aynı sonucu verir: tabloda Abel diye saklanan satır.`,
})}
<p>Bu fonksiyonları WHERE’de kullanırsan veri tabloda hangi harflerle saklanmış olursa olsun aradığını bulursun. SELECT’te kullanırsan sonucun görünüşünü değiştirirsin; tablodaki veri değişmez.</p>

${h2('Metin fonksiyonları')}
<p>Bu fonksiyonlar bir metni alır; ondan bir parça çıkarır, metni değiştirir, biçimlendirir ya da sayar.</p>
${term(`CONCAT`, `Birleştir`, `<p>CONCAT, iki değeri uç uca ekler; ${sqlcode(`'Hello' || 'World'`)} ile aynı işi yapar.</p>`, {
  star: true,
  exam: `Joins two values together`,
  more: `<p>PostgreSQL’de CONCAT’e ikiden fazla değer de verebilirsin; Oracle’da sadece iki değer alır.</p>`,
})}
${sql(`SELECT CONCAT('Hello', 'World');

SELECT CONCAT(first_name, last_name)
FROM employees;`)}
${dbTable('Sonuç', ['concat'], [['EllenAbel'], ['CurtisDavies'], ['...']], [], {
  note: `Ad ile soyad arasına boşluk konmadı. İlk sorgunun sonucu da HelloWorld’dür.`,
})}
${term(`SUBSTR`, `Parça al`, `<p>SUBSTR(metin, başlangıç, uzunluk), metnin verdiğin konumdan başlayan parçasını verir; uzunluğu yazmazsan metnin sonuna kadar alır.</p>`, {
  star: true,
  exam: `Extracts a string of a determined length`,
})}
${table(['Sorgu', 'Sonuç', 'Ne oldu?'], [
  [sqlcode(`SUBSTR('HelloWorld', 1, 5)`), 'Hello', '1. karakterden başlayıp 5 karakter aldı.'],
  [sqlcode(`SUBSTR('HelloWorld', 6)`), 'World', '6. karakterden sonuna kadar aldı.'],
  [sqlcode('SUBSTR(last_name, 1, 3)'), 'Abe, Dav, …', 'Her soyadının ilk 3 harfini aldı.'],
])}
${term(`LENGTH`, `Uzunluk`, `<p>LENGTH, metinde kaç karakter olduğunu sayı olarak verir; ${sqlcode(`LENGTH('HelloWorld')`)} 10 döndürür.</p>`, {
  star: true,
  exam: `Shows the length of a string as a number value`,
  more: `<p>${sqlcode('LENGTH(last_name)')} ise her çalışan için soyadının harf sayısını verir: Abel için 4, Davies için 6.</p>`,
})}
${term(`INSTR`, `Konum bul`, `<p>INSTR, aradığın karakterin metinde ilk geçtiği yerin sırasını verir; bulamazsa 0 döndürür.</p>`, {
  star: true,
  exam: `Finds the numeric position of the specified character(s)`,
})}
${mix('INSTR ve STRPOS', `INSTR sadece Oracle’da vardır. PostgreSQL’de aynı iş için <b>STRPOS(metin, aranan)</b> ya da <b>POSITION(aranan IN metin)</b> kullanırsın.`)}
${sql(`SELECT STRPOS('HelloWorld', 'W');

SELECT last_name, STRPOS(last_name, 'a')
FROM employees;`)}
${dbTable('Sonuç', ['last_name', 'strpos'], [['Abel', '0'], ['Davies', '2'], ['...', '...']], [], {
  note: `W, HelloWorld’ün 6. karakteri olduğu için ilk sorgu 6 verir. Abel’da büyük A var, küçük a yok; bu yüzden sonuç 0.`,
})}
${term(`LPAD`, `Soldan doldur`, `<p>LPAD(metin, toplam uzunluk, dolgu karakteri), metni istediğin uzunluğa gelene kadar soldan doldurur, böylece metin sağa yaslanır.</p>`, {
  star: true,
  exam: `Pads the left side of a character string, resulting in a right-justified value`,
})}
${term(`RPAD`, `Sağdan doldur`, `<p>RPAD aynı işi sağ taraftan yapar, böylece metin sola yaslanır.</p>`, {
  star: true,
  exam: `Pads the right-hand side of a character string, resulting in a left-justified value`,
})}
${table(['Sorgu', 'Sonuç'], [
  [sqlcode(`LPAD('HelloWorld', 15, '-')`), sqlcode('-----HelloWorld')],
  [sqlcode(`RPAD('HelloWorld', 15, '-')`), sqlcode('HelloWorld-----')],
  [sqlcode(`LPAD(last_name, 10, '*')`), `${sqlcode('******Abel')} ${sqlcode('****Davies')}`],
  [sqlcode(`RPAD(last_name, 10, '*')`), `${sqlcode('Abel******')} ${sqlcode('Davies****')}`],
], 'nobr-code')}
<p>HelloWorld 10 karakter olduğu için 15’e tamamlamak üzere 5 tane - eklendi.</p>
${term(`TRIM`, `Kırp`, `<p>TRIM, verdiğin karakteri metnin başından (LEADING), sonundan (TRAILING) ya da iki ucundan birden (BOTH) siler.</p>`, {
  star: true,
  exam: `Removes all specified characters from either the beginning, the end, or both beginning and end of a string`,
})}
${table(['Sorgu', 'Sonuç'], [
  [sqlcode(`TRIM(LEADING 'a' FROM 'abcba')`), 'bcba'],
  [sqlcode(`TRIM(TRAILING 'a' FROM 'abcba')`), 'abcb'],
  [sqlcode(`TRIM(BOTH 'a' FROM 'abcba')`), 'bcb'],
], 'nobr-code')}
<p>Ortadaki b ve c’ye dokunulmaz; TRIM sadece uçlara bakar.</p>
${term(`REPLACE`, `Değiştir`, `<p>REPLACE(metin, aranan, yenisi), metinde aradığın her parçayı yenisiyle değiştirir.</p>`, {
  star: true,
  exam: `Replaces a sequence of characters in a string with another set of characters`,
})}
${table(['Sorgu', 'Sonuç'], [
  [sqlcode(`REPLACE('JACK and JUE', 'J', 'BL')`), 'BLACK and BLUE'],
  [sqlcode(`REPLACE('JACK and JUE', 'J', '')`), 'ACK and UE'],
  [sqlcode(`REPLACE(last_name, 'a', '*')`), 'Abel, D*vies, De H**n'],
])}
${mix('REPLACE’ın üçüncü değeri', `Oracle’da üçüncü değeri yazmazsan aranan parça silinir. PostgreSQL’de üçüncü değer zorunludur; silmek için boş metin (${sqlcode(`''`)}) yazarsın.`)}

${h2('Fonksiyonlarda alias')}
<p>Fonksiyonun sonucu tablodaki bir kolon olmadığı için başlığı ona alias verip vermemene göre değişir:</p>
${sql(`SELECT LOWER(last_name)||LOWER(SUBSTR(first_name,1,1))
  AS "User Name"
FROM employees;`)}
${dbTable('Sonuç', ['User Name'], [['abele'], ['daviesc'], ['de haanl'], ['...']], [], {
  note: `Soyadının tamamı ile adın ilk harfi küçük harfe çevrilip birleştirildi, başlık da alias’taki User Name oldu.`,
})}
${sql(`SELECT LOWER(last_name)||LOWER(SUBSTR(first_name,1,1))
FROM f_staffs;`)}
${dbTable('Sonuç', ['?column?'], [['does'], ['millerb'], ['tuttlem']], [], {
  note: `Alias yok. PostgreSQL bu yüzden başlığa ?column? yazıyor; tek bir fonksiyon olsaydı fonksiyonun adını (mesela lower) yazardı.`,
})}

${h2('Değişkenle sorgu')}
${term(`Substitution variable`, `Yerine değer konan değişken`, `<p>Aynı sorguyu farklı değerlerle tekrar tekrar çalıştıracaksan, değerin yerine başında iki nokta olan bir değişken yazarsın; değer sorgu çalışırken verilir.</p>`, {
  star: true,
  exam: `Replace the hardcoded value in your statement with a :named_variable`,
})}
${sql(`SELECT first_name, last_name, salary, department_id
FROM employees
WHERE department_id = :enter_dept_id;`)}
<p>Değişkeni tanıyan, adının başındaki <b>iki noktadır</b> (:). Derste kullanılan Oracle Application Express, sorguyu çalıştırınca bu değeri sana bir pencerede sorar. Orada metin ve tarihleri tırnaksız girersin.</p>
${note(`PostgreSQL’in psql aracında değişkene önce <b>\\set</b> ile değer verirsin, sonra sorguda <b>:ad</b> diye kullanırsın. Değer bir metinse <b>:'ad'</b> yazarsın; böylece psql değeri tek tırnağa kendisi alır.`, 'PostgreSQL’de')}
${sql(`\\set l_name 'King'
SELECT * FROM employees WHERE last_name = :'l_name';`)}
`,
    },
  ],
});
