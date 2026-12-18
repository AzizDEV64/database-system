// SQL 8: grup fonksiyonları (kaynak: inglizce/SQL/8-1.pdf, 8-2.pdf).
// 8-2'deki NVL PostgreSQL'de yok; sorgular COALESCE ile yazılır, NVL bir Karıştırma kutusunda anlatılır.
// Kurallar sql2.js ile aynı: her şey PostgreSQL'e göre, employees sonuçları gerçek PostgreSQL çıktısıyla karşılaştırıldı.
// wf_countries deneme veritabanında yok; onun örnekleri tek fonksiyonluk olduğu için kısa bir tabloda verilir.
// SUM(area) sorgusuna WHERE region_id = 29 eklendi (sonuç 241424 bölge 29'un toplamı; AVG örneğiyle tutarlı).
// sqlcode() sek.js'te, NULLV sql2.js'te tanımlı. no: 17 sadece sıralama ve test adresi (#/test/17) içindir.

SECTIONS.push({
  no: 17,
  label: 'SQL 8',
  title: 'Grup fonksiyonları',
  en: 'Database Programming with SQL, Section 8',
  quizSub: 'SQL Section 8 quiz',
  desc: 'Bir sürü satırdan tek bir sonuç çıkarmayı öğreneceksin: en büyük ve en küçük değer, toplam, ortalama, satır sayısı, varyans ve standart sapma.',
  lessons: [
    // -------------------------------------------------------------- SQL 8-1
    {
      id: 'sql-8-1',
      label: 'SQL 8-1',
      title: 'Grup fonksiyonları',
      en: 'Group Functions',
      html: `
${h2('Grup fonksiyonu nedir?')}
<p>Okul gazetesi için öğrencilerin yaş ortalamasını bulman gerekse herkese yaşını sorup toplaman ve öğrenci sayısına bölmen gerekirdi; bu çok yavaş ve zor olurdu. Doğum tarihleri bir STUDENT tablosunda dursaydı tek bir sorguyla bulurdun. Bunu grup fonksiyonları yapar.</p>
${term(`Group functions`, `Grup fonksiyonları`, `<p>Grup fonksiyonu bir satır kümesi üzerinde çalışır ve her grup için tek bir sonuç verir; küme tablonun tamamı da olabilir, belli bir satır grubu da.</p>`, {
  star: true,
  exam: `Group functions operate on sets of rows to give one result per group`,
})}
<p>Yedi grup fonksiyonu vardır:</p>
${table(['Fonksiyon', 'Ne döndürür?', 'Sınavda'], [
  [sqlcode('MIN'), 'En küçük değeri. Her veri tipiyle çalışır.', 'Used with columns that store any data type to return the minimum value'],
  [sqlcode('MAX'), 'En büyük değeri. Her veri tipiyle çalışır.', 'Used with columns that store any data type to return the maximum value'],
  [sqlcode('SUM'), 'Değerlerin toplamını. Sadece sayılarla çalışır.', 'Used with columns that store numeric data to find the total or sum of values'],
  [sqlcode('AVG'), 'Değerlerin ortalamasını. Sadece sayılarla çalışır.', 'Used with columns that store numeric data to compute the average'],
  [sqlcode('COUNT'), 'Satır sayısını.', 'Returns the number of rows'],
  [sqlcode('VARIANCE'), 'Verinin ortalama etrafında ne kadar dağıldığını (varyans). Sadece sayılarla çalışır.', 'Used with columns that store numeric data to calculate the spread of data around the mean'],
  [sqlcode('STDDEV'), 'Varyans gibi verinin dağılımını (standart sapma). Sadece sayılarla çalışır.', 'Similar to variance, standard deviation measures the spread of data'],
], 'nobr-code')}
<p>Sınıfın son sınavdaki ortalaması 82 olsun. Notlar 40 ile 100 arasına dağılmışsa varyans, notların 78 ile 88 arasında kaldığı duruma göre daha büyük olur. Standart sapma da böyledir: ortalamaları aşağı yukarı aynı iki veri kümesinden hangisi daha çok dağılmışsa onun standart sapması daha büyüktür. Bu iki fonksiyonun nasıl hesaplandığını bilmen gerekmiyor; onları tanıyıp kullanabilmen yeterli.</p>

${h2('SELECT’te kullanmak')}
<p>Grup fonksiyonları SELECT’e yazılır. WHERE eklersen fonksiyon tablonun sadece o koşula uyan satırları üzerinde çalışır:</p>
${sql(`SELECT column, group_function(column), ...
FROM table
WHERE condition;`)}
${sql(`SELECT MAX(salary)
FROM employees;`)}
${dbTable('Sonuç', ['max'], [['24000']], [], {
  note: `employees’teki 20 maaştan tek bir sonuç çıktı: en büyüğü. MIN(salary) de aynı şekilde 2500 döndürür.`,
})}
${term(`Group functions in WHERE`, `WHERE’de grup fonksiyonu olmaz`, `<p>Grup fonksiyonlarını WHERE’de kullanamazsın; aşağıdaki sorgu hata verir.</p>`, {
  star: true,
  exam: `Group functions cannot be used in the WHERE clause`,
})}
${sql(`SELECT last_name, first_name
FROM employees
WHERE salary = MIN(salary);`)}
${note(`PostgreSQL bu sorguda “aggregate functions are not allowed in WHERE” hatası verir. Oracle’daki hata ise “ORA-00934: group function is not allowed here” olur.`)}

${h2('Örnekler')}
<p>MIN ve MAX her veri tipiyle çalışır. Sayıda en küçük ya da en büyük sayıyı, metinde alfabede ilk ya da son geleni, tarihte en eski ya da en yeni tarihi verir. Dünya ülkelerini tutan wf_countries tablosunda:</p>
${table(['wf_countries’te', 'Sonuç'], [
  [sqlcode('MIN(life_expect_at_birth)'), '32.62'],
  [sqlcode('MAX(life_expect_at_birth)'), '83.51'],
  [sqlcode('MIN(country_name)'), 'Anguilla'],
  [sqlcode('MAX(country_name)'), 'Western Sahara'],
  [sqlcode('VARIANCE(life_expect_at_birth)'), '143.2394'],
  [sqlcode('STDDEV(life_expect_at_birth)'), '11.9683'],
], 'nobr-code')}
<p>Son iki sonuç ROUND ile virgülden sonra dört basamağa yuvarlandı.</p>
<p>employees’te en eski işe giriş tarihi:</p>
${sql(`SELECT MIN(hire_date)
FROM employees;`)}
${dbTable('Sonuç', ['min'], [['1987-06-17']], [], {
  note: `MAX(hire_date) de en yeni tarihi, 2000-01-29’u verir.`,
})}
<p>SUM ve AVG sadece sayılarla çalışır. wf_countries’te 29 numaralı bölgenin (Karayipler) ülkelerinin alanları toplamı ${sqlcode('SUM(area)')} ile 241424, ortalaması ${sqlcode('AVG(area)')} ile 9656.96 çıkar. employees’te 90 numaralı departmanın maaş toplamı:</p>
${sql(`SELECT SUM(salary)
FROM employees
WHERE department_id = 90;`)}
${dbTable('Sonuç', ['sum'], [['58000']], [], {
  note: `WHERE, fonksiyonu sadece 90 numaralı departmanın satırlarıyla sınırladı.`,
})}
${sql(`SELECT ROUND(AVG(salary), 2)
FROM employees
WHERE department_id = 90;`)}
${dbTable('Sonuç', ['round'], [['19333.33']], [], {
  note: `Ortalama, virgülden sonra iki basamağa yuvarlandı. Kolon başlığı en dıştaki fonksiyonun adı oldu.`,
})}
${mix('AVG’nin sonucu PostgreSQL’de', `PostgreSQL’de AVG sonucu uzun bir ondalıkla döndürür: ${sqlcode('AVG(salary)')} burada 19333.333333333333 verir, wf_countries’teki ${sqlcode('AVG(area)')} de 9656.9600000000000000 olarak görünür. Kısa bir sayı istiyorsan ROUND kullanırsın.`)}

${h2('Grup fonksiyonları ve NULL')}
${term(`Group functions and NULL`, `NULL değerler sayılmaz`, `<p>Grup fonksiyonları NULL değerleri görmezden gelir; AVG, NULL olmayan değerlerin toplamını NULL olmayan satırların sayısına böler.</p>`, {
  star: true,
  exam: `Group functions ignore NULL values`,
})}
${dbTable('employees', ['last_name', 'commission_pct'], [['King', NULLV], ['Kochhar', NULLV], ['De Haan', NULLV], ['Zlotkey', '0.20'], ['Abel', '0.30'], ['Taylor', '0.20'], ['Grant', '0.15'], ['Mourgos', NULLV], ['...', '...']])}
${sql(`SELECT AVG(commission_pct)
FROM employees;`)}
${dbTable('Sonuç', ['avg'], [['0.21250000000000000000']], [], {
  note: `employees’in 20 satırından sadece 4’ünde commission_pct var, öbür 16’sı NULL. Ortalama (0.20 + 0.30 + 0.20 + 0.15) / 4 = 0.2125 diye hesaplandı; NULL’lar hesaba katılmadı.`,
})}

${h2('Birden fazla grup fonksiyonu')}
<p>SELECT’e aynı ya da farklı kolonlar üzerinde birden fazla grup fonksiyonu yazabilirsin:</p>
${sql(`SELECT MAX(salary), MIN(salary), MIN(employee_id)
FROM employees
WHERE department_id = 60;`)}
${dbTable('Sonuç', ['max', 'min', 'min'], [['9000', '4200', '103']], [], {
  note: `60 numaralı departmandaki en yüksek maaş, en düşük maaş ve en küçük employee_id tek satırda geldi.`,
})}

${h2('Kurallar')}
<ul>
  <li>Grup fonksiyonları NULL değerleri görmezden gelir.</li>
  <li>Grup fonksiyonları WHERE’de kullanılamaz.</li>
  <li>MIN, MAX ve COUNT her veri tipiyle çalışır; SUM, AVG, STDDEV ve VARIANCE sadece sayılarla çalışır.</li>
</ul>
`,
    },
    // -------------------------------------------------------------- SQL 8-2
    {
      id: 'sql-8-2',
      label: 'SQL 8-2',
      title: 'COUNT, DISTINCT ve NVL',
      en: 'COUNT, DISTINCT, NVL',
      html: `
${h2('COUNT')}
<p>Okuldaki bütün öğrencileri elle saymak zor bir iş olurdu. Grup fonksiyonları bu tür hesapları veriyi bir araya toplayarak kolayca yapar.</p>
${term(`Aggregate`, `Bir araya toplamak`, `<p>Aggregate, ayrı ayrı parçaları birleştirerek oluşan şey demektir; veriyi SQL fonksiyonlarıyla bir araya toplamak, elle yapılacak hesapları yapmanı sağlar.</p>`, {
  exam: `Something that is formed by combining several separate elements`,
})}
${term(`COUNT (expression)`, `NULL olmayan değerleri saymak`, `<p>${sqlcode('COUNT(expression)')}, verdiğin kolondaki <b>NULL olmayan</b> değerlerin sayısını döndürür.</p>`, {
  star: true,
  exam: `COUNT(expression) returns the number of NON-NULL values in the expression column`,
})}
${sql(`SELECT COUNT(job_id)
FROM employees;`)}
${dbTable('Sonuç', ['count'], [['20']], [], {
  note: `Her çalışanın bir job_id’si olduğu için 20 geldi.`,
})}
<p>employees’te 20 satır var; ${sqlcode('SELECT commission_pct FROM employees;')} de 20 satır döndürür. Ama COUNT, commission_pct’deki NULL’ları saymaz:</p>
${sql(`SELECT COUNT(commission_pct)
FROM employees;`)}
${dbTable('Sonuç', ['count'], [['4']], [], {
  note: `20 çalışandan sadece 4’ünün commission_pct’si var; öbür 16 NULL sayılmadı.`,
})}
${term(`COUNT(*)`, `Bütün satırları saymak`, `<p>${sqlcode('COUNT(*)')} bir kolona bakmaz, sonuçtaki satırların sayısını döndürür; tekrar eden satırları ve bazı kolonları NULL olan satırları da sayar.</p>`, {
  star: true,
  exam: `COUNT(*) returns the number of rows in a table`,
  more: `<p>Sözdizimi kuralları her fonksiyonun parantez içinde en az bir argüman almasını ister; bu yüzden kolon yerine (*) yazılır.</p>`,
})}
<p>WHERE eklersen COUNT(*) koşulu sağlayan satırları sayar. 1 Ocak 1996’dan önce işe giren çalışanların sayısı:</p>
${sql(`SELECT COUNT(*)
FROM employees
WHERE hire_date < '1996-01-01';`)}
${dbTable('Sonuç', ['count'], [['9']])}

${h2('DISTINCT')}
<p>DISTINCT’in tekrar eden değerleri elediğini SQL 2-1’de görmüştün. DISTINCT olmadan ${sqlcode('SELECT job_id FROM employees;')} 20 satır döndürür ve AD_VP gibi değerler birden fazla kez gelir. DISTINCT ile her job_id bir kez gelir:</p>
${sql(`SELECT DISTINCT job_id
FROM employees;`)}
${dbTable('Sonuç', ['job_id'], [['AC_ACCOUNT'], ['AC_MGR'], ['AD_ASST'], ['AD_PRES'], ['AD_VP'], ['IT_PROG'], ['...']], [], {
  note: `20 satır yerine 12 satır geldi.`,
})}
${term(`DISTINCT with more than one column`, `Tekrar etmeyen birleşimler`, `<p>DISTINCT’i birden fazla kolonla kullanırsan, seçtiğin kolonların tekrar etmeyen <b>birleşimlerini</b> döndürür.</p>`, {
  star: true,
  exam: `Returns non-duplicate combinations of the selected columns`,
})}
${sql(`SELECT DISTINCT job_id, department_id
FROM employees;`)}
${dbTable('Sonuç', ['job_id', 'department_id'], [['IT_PROG', '60'], ['SA_REP', '80'], ['ST_MAN', '50'], ['AD_VP', '90'], ['SA_MAN', '80'], ['SA_REP', NULLV], ['...', '...']], [1, 5], {
  note: `SA_REP iki kez geldi, çünkü department_id’leri farklı (80 ve NULL). Kolonların ikisinde de tekrar eden değerler var, ama aynı job_id ile department_id birleşimi bir kez geliyor. Sonuç 13 satır.`,
})}

${h2('Grup fonksiyonlarında DISTINCT')}
${term(`DISTINCT in group functions`, `Tekrarları bir kez hesaba katmak`, `<p>DISTINCT bütün grup fonksiyonlarıyla kullanılabilir ve fonksiyonun tekrar eden değerleri sadece bir kez hesaba katmasını sağlar.</p>`, {
  star: true,
  exam: `Using DISTINCT makes the function consider only non-duplicate values`,
})}
<p>90 numaralı departmanın maaşları 24000, 17000 ve 17000’dir. İki sorgu farklı sonuç verir:</p>
${sql(`SELECT SUM(salary)
FROM employees
WHERE department_id = 90;`)}
${dbTable('Sonuç', ['sum'], [['58000']])}
${sql(`SELECT SUM(DISTINCT salary)
FROM employees
WHERE department_id = 90;`)}
${dbTable('Sonuç', ['sum'], [['41000']], [], {
  note: `İkinci sorgu 17000’i sadece bir kez topladı: 24000 + 17000 = 41000.`,
})}
${term(`COUNT (DISTINCT expression)`, `Farklı değerleri saymak`, `<p>${sqlcode('COUNT(DISTINCT expression)')}, kolondaki tekrar etmeyen değerlerin sayısını döndürür.</p>`, {
  star: true,
  exam: `When using DISTINCT with COUNT, the result set will return the number of non-duplicate column values`,
})}
<p>Çalışanlara kaç farklı iş verilmiş?</p>
${sql(`SELECT COUNT(DISTINCT job_id)
FROM employees;`)}
${dbTable('Sonuç', ['count'], [['12']])}
<p>Çalışanlara kaç farklı maaş ödeniyor?</p>
${sql(`SELECT COUNT(DISTINCT salary)
FROM employees;`)}
${dbTable('Sonuç', ['count'], [['18']])}

${h2('NVL ile NULL’ları hesaba katmak')}
<p>Bazen NULL’ların da hesaba girmesini istersin. Bir restoran sahibi ne kadar yiyecek sipariş edeceğine günlük ortalama müşteri siparişine bakarak karar veriyor olsun. Restoranın kapalı olduğu günlerde hiç müşteri gelmez; sahibi, kapalı günleri de ortalamaya katmanın sadece müşteri gelen günleri saymaktan daha iyi bir gösterge olduğunu fark etmiştir.</p>
${term(`NVL`, `NULL yerine değer koymak`, `<p>NVL, NULL olan değerin yerine verdiğin değeri koyar; ${sqlcode('AVG(NVL(customer_orders, 0))')} NULL günleri 0 sayarak ortalamaya katar.</p>`, {
  star: true,
  exam: `Sometimes it is desirable to include NULL values in group functions`,
})}
${mix('NVL ve COALESCE', `NVL sadece Oracle’da vardır; PostgreSQL’de “function nvl does not exist” hatası verir. PostgreSQL’de aynı işi ${sqlcode('COALESCE')} yapar: ${sqlcode('NVL(commission_pct, 0)')} yerine ${sqlcode('COALESCE(commission_pct, 0)')} yazarsın.`)}
${sql(`SELECT AVG(commission_pct)
FROM employees;`)}
${dbTable('Sonuç', ['avg'], [['0.21250000000000000000']])}
${sql(`SELECT AVG(COALESCE(commission_pct, 0))
FROM employees;`)}
${dbTable('Sonuç', ['avg'], [['0.04250000000000000000']], [], {
  note: `İlk sorgu sadece commission_pct’si olan 4 çalışanın ortalamasını aldı: 0.85 / 4 = 0.2125. İkinci sorgu NULL’ların yerine 0 koydu ve 20 satırın hepsini hesaba kattı: 0.85 / 20 = 0.0425. Bu yüzden ortalama çok daha düşük çıktı.`,
})}
`,
    },

  ],
});
