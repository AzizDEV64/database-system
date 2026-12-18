// SQL 9: GROUP BY ve HAVING (kaynak: inglizce/SQL/9-1.pdf).
// Kurallar sql2.js ile aynı: her şey PostgreSQL'e göre, employees sonuçları gerçek PostgreSQL çıktısıyla karşılaştırıldı.
// PostgreSQL farkları: iç içe grup fonksiyonu (MAX(AVG(...))) hata verir; GROUP BY'da alias'a izin verilir;
// HAVING, GROUP BY'dan önce yazılamaz. İç içe fonksiyonların PostgreSQL karşılığı alt sorgu gerektirdiği için yazılmaz,
// kavram anlatılır. wf_countries deneme veritabanında yok; onun sonuç tablosu olduğu gibi verilir.
// sqlcode() sek.js'te, NULLV sql2.js'te tanımlı. no: 18 sadece sıralama ve test adresi (#/test/18) içindir.

SECTIONS.push({
  no: 18,
  label: 'SQL 9',
  title: 'Satırları gruplamak (GROUP BY ve HAVING)',
  en: 'Database Programming with SQL, Section 9',
  quizSub: 'SQL Section 9 quiz',
  desc: 'Satırları gruplara ayırıp her grup için ayrı bir sonuç almayı ve grupları HAVING ile süzmeyi öğreneceksin.',
  lessons: [
    // -------------------------------------------------------------- SQL 9-1
    {
      id: 'sql-9-1',
      label: 'SQL 9-1',
      title: 'GROUP BY ve HAVING',
      en: 'Using Group By and Having Clauses',
      html: `
${h2('Neden gruplamak?')}
<p>Bütün öğrencilerin boy ortalamasını ${sqlcode('SELECT AVG(height) FROM students;')} ile bulursun. Ama ortalamayı her sınıf için ayrı istersen, bildiklerinle her sınıfa ayrı bir sorgu yazman gerekir:</p>
${sql(`SELECT AVG(height) FROM students WHERE year_in_school = 10;
SELECT AVG(height) FROM students WHERE year_in_school = 11;
SELECT AVG(height) FROM students WHERE year_in_school = 12;`)}
<p>Bu işi tek bir sorguyla GROUP BY ve HAVING yapar.</p>

${h2('GROUP BY')}
${term(`GROUP BY`, `Satırları gruplara ayırmak`, `<p>GROUP BY, tablonun satırlarını daha küçük gruplara ayırır; grup fonksiyonları da sonra her grup için ayrı bir özet sonuç döndürür.</p>`, {
  star: true,
  exam: `Used to divide the rows in a table into smaller groups`,
})}
${sql(`SELECT department_id, AVG(salary)
FROM employees
GROUP BY department_id
ORDER BY department_id;`)}
${dbTable('Sonuç', ['department_id', 'avg'], [['10', '4400.0000000000000000'], ['20', '9500.0000000000000000'], ['50', '3500.0000000000000000'], ['60', '6400.0000000000000000'], ['80', '10033.3333333333333333'], ['90', '19333.333333333333'], ['110', '10150.0000000000000000'], [NULLV, '7000.0000000000000000']], [], {
  note: `Satırlar department_id’ye göre gruplandı, AVG her gruba ayrı uygulandı. Departmanı olmayan Grant da kendi grubunu (NULL) oluşturdu.`,
})}
<p>Her departmandaki en yüksek maaşı bulmak istiyorsun. GROUP BY’a hangi kolona göre gruplanacağını yazarsın:</p>
${dbTable('employees', ['department_id', 'salary'], [['90', '24000'], ['90', '17000'], ['90', '17000'], ['60', '9000'], ['60', '6000'], ['60', '4200'], ['50', '5800'], ['...', '...']])}
${sql(`SELECT MAX(salary)
FROM employees
GROUP BY department_id;`)}
${dbTable('Sonuç', ['max'], [['7000'], ['24000'], ['13000'], ['...']], [], {
  note: `Her departman için bir en yüksek maaş geldi; 90 numaralı departmanın üç maaşından 24000 çıktı. Ama hangi maaşın hangi departmana ait olduğu görünmüyor.`,
})}
<p>Bu yüzden GROUP BY’daki kolonu genellikle SELECT’e de yazarsın:</p>
${sql(`SELECT department_id, MAX(salary)
FROM employees
GROUP BY department_id;`)}
${dbTable('Sonuç', ['department_id', 'max'], [[NULLV, '7000'], ['90', '24000'], ['20', '13000'], ['...', '...']])}
${term(`Columns in GROUP BY`, `SELECT’teki kolon GROUP BY’da da olmalı`, `<p>SELECT’te grup fonksiyonunun içinde olmayan her kolon GROUP BY’da da yazılmak zorundadır.</p>`, {
  star: true,
  exam: `Any column listed in the SELECT clause that is not part of a group function must be listed in a GROUP BY clause`,
})}
${sql(`SELECT job_id, last_name, AVG(salary)
FROM employees
GROUP BY job_id;`)}
${note(`Bu sorgu hata verir. job_id sorun değil, çünkü her job_id grubu tek satır üretir. Ama aynı job_id’de birden fazla çalışan olabilir (SA_REP’te üç kişi var), bu yüzden last_name o tek satıra sığmaz. PostgreSQL bunu “column "employees.last_name" must appear in the GROUP BY clause or be used in an aggregate function” diye bildirir; Oracle’daki hata “ORA-00979: not a GROUP BY expression” olur.`)}

${h2('COUNT ile gruplamak')}
<p>wf_countries’te her bölgede kaç ülke olduğunu sayan sorgu:</p>
${sql(`SELECT COUNT(country_name), region_id
FROM wf_countries
GROUP BY region_id
ORDER BY region_id;`)}
${dbTable('Sonuç', ['count', 'region_id'], [['15', '5'], ['28', '9'], ['21', '11'], ['8', '13'], ['...', '...']])}
<p>Grup fonksiyonları NULL’ları saymaz; adı olmayan bir ülke olsaydı sayıya girmezdi. Böyle bir şey pek olası değil, ama sorgu yazarken her ihtimali düşünmen gerekir. ${sqlcode('COUNT(*)')} kullanmak daha iyidir; hangi kolonda NULL olduğuna bakmadan her gruptaki bütün satırları sayar.</p>

${h2('WHERE ile GROUP BY')}
<p>WHERE, satırları gruplara ayrılmadan <b>önce</b> eler:</p>
${sql(`SELECT department_id, MAX(salary)
FROM employees
WHERE last_name != 'King'
GROUP BY department_id;`)}
${dbTable('Sonuç', ['department_id', 'max'], [[NULLV, '7000'], ['90', '17000'], ['20', '13000'], ['...', '...']], [1], {
  note: `King, WHERE ile gruplamadan önce çıkarıldı. Bu yüzden 90 numaralı departmanın en yüksek maaşı 24000 değil 17000 oldu.`,
})}
<p>GROUP BY kullanırken şunları unutma:</p>
<ul>
  <li>SELECT’te bir grup fonksiyonunun yanında başka kolonlar da varsa, o kolonların her biri GROUP BY’da da olmalıdır.</li>
  <li>GROUP BY’da kolon alias’ı kullanamazsın.</li>
  <li>WHERE, satırları gruplara ayrılmadan önce eler.</li>
</ul>
${mix('GROUP BY’da alias', `Oracle’da GROUP BY’a kolon alias’ı yazamazsın. PostgreSQL buna izin verir (${sqlcode('SELECT department_id AS dept … GROUP BY dept')} çalışır), ama kural aynıdır: GROUP BY’a kolonun kendi adını yaz.`)}

${h2('Grupların içinde gruplar')}
${term(`GROUP BY on more than one column`, `Birden fazla kolona göre gruplamak`, `<p>GROUP BY’a birden fazla kolon yazarsan gruplar daha küçük gruplara bölünür; mesela çalışanları önce departmana, sonra her departmanın içinde işe göre gruplarsın.</p>`, {
  star: true,
  exam: `Sometimes you need to divide groups into smaller groups`,
})}
${sql(`SELECT department_id, job_id, count(*)
FROM employees
WHERE department_id > 40
GROUP BY department_id, job_id;`)}
${dbTable('Sonuç', ['department_id', 'job_id', 'count'], [['110', 'AC_ACCOUNT', '1'], ['50', 'ST_CLERK', '4'], ['80', 'SA_REP', '2'], ['90', 'AD_VP', '2'], ['50', 'ST_MAN', '1'], ['...', '...', '...']], [], {
  note: `Her departmanda her işi kaç çalışanın yaptığı görünüyor: 50 numaralı departmanda 4 ST_CLERK ve 1 ST_MAN var.`,
})}

${h2('İç içe grup fonksiyonları')}
${mix('İç içe grup fonksiyonları ve PostgreSQL', `PostgreSQL grup fonksiyonlarını iç içe yazmana izin vermez; ${sqlcode('MAX(AVG(salary))')} “aggregate function calls cannot be nested” hatası verir. Bu kısım Oracle’da çalışır; kavramı bilmen yeterli.`)}
${term(`Nesting group functions`, `Grup fonksiyonunu iç içe yazmak`, `<p>Oracle’da GROUP BY kullanıldığında grup fonksiyonları en fazla iki kat iç içe yazılabilir.</p>`, {
  exam: `Group functions can be nested to a depth of two when GROUP BY is used`,
})}
${sql(`SELECT max(avg(salary))
FROM employees
GROUP BY department_id;`)}
<p>Bu sorgu Oracle’da <b>tek</b> bir değer döndürür: önce her departmanın ortalama maaşını bulur, sonra bu listeden en büyüğünü seçer.</p>

${h2('HAVING')}
<p>Her departmandaki en yüksek maaşı, ama sadece birden fazla çalışanı olan departmanlar için istiyorsun. Koşulu WHERE’e yazarsan hata alırsın, çünkü WHERE tek tek satırları seçer, grupları değil; bu yüzden WHERE’de grup fonksiyonu kullanamazsın:</p>
${sql(`SELECT department_id, MAX(salary)
FROM employees
WHERE COUNT(*) > 1
GROUP BY department_id;`)}
${term(`HAVING`, `Grupları süzmek`, `<p>WHERE satırları süzer, HAVING ise GROUP BY’ın oluşturduğu grupları süzer: önce satırlar gruplanır, grup fonksiyonları uygulanır, sonra sadece HAVING’e uyan gruplar gösterilir.</p>`, {
  star: true,
  exam: `The WHERE clause is used to restrict rows; the HAVING clause is used to restrict groups returned from a GROUP BY clause`,
})}
${sql(`SELECT department_id, MAX(salary)
FROM employees
GROUP BY department_id
HAVING COUNT(*) > 1
ORDER BY department_id;`)}
${dbTable('Sonuç', ['department_id', 'max'], [['20', '13000'], ['50', '5800'], ['60', '9000'], ['80', '11000'], ['90', '24000'], ['110', '12000']], [], {
  note: `Önce her departmanın en yüksek maaşı bulundu, sonra HAVING tek çalışanı olan grupları eledi: 10 numaralı departman ve departmanı olmayan Grant’in grubu gelmedi.`,
})}
<p>HAVING ile GROUP BY farklı kolonları kullanabilir. Bu sorgu wf_countries’i region_id’ye göre gruplar, ama grupları nüfusa göre süzer; sadece en küçük ülke nüfusu 300000’den büyük olan bölgeler gelir:</p>
${sql(`SELECT region_id, ROUND(AVG(population))
FROM wf_countries
GROUP BY region_id
HAVING MIN(population) > 300000
ORDER BY region_id;`)}
${dbTable('Sonuç', ['region_id', 'round'], [['14', '27037687'], ['17', '18729285'], ['30', '193332379'], ['34', '173268273'], ['143', '12023602'], ['145', '8522790'], ['151', '28343051']])}

${h2('Yazım sırası')}
${term(`Clause order`, `Bölümlerin sırası`, `<p>Bölümleri SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY sırasıyla yazarsın; ORDER BY varsa her zaman en sondadır.</p>`, {
  star: true,
  exam: `The ORDER BY clause (if used) is always last`,
})}
${sql(`SELECT column, group_function
FROM table
WHERE condition
GROUP BY column
HAVING group_condition
ORDER BY column;`)}
${mix('HAVING’in yeri', `Oracle, HAVING’i GROUP BY’dan önce yazmana izin verir, ama bu önerilmez. PostgreSQL’de HAVING’i GROUP BY’dan önce yazarsan “syntax error” alırsın; her zaman yukarıdaki sırayla yaz.`)}
`,
    },
  ],
});
