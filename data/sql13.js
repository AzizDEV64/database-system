// SQL 13: tabloyu değiştirmek (kaynak: inglizce/SQL/13-3.pdf; 13-1 ve 13-2 henüz yok).
// Kurallar sql2.js ile aynı: her şey PostgreSQL'e göre, komutlar gerçek PostgreSQL'de denendi.
// Oracle'a özel olanlar (MODIFY, ADD (…), SET UNUSED, RENAME, FLASHBACK TABLE, recycle bin, PURGE, FLASHBACK QUERY)
// kavram olarak anlatılır; PostgreSQL'de karşılığı olanlar (ALTER COLUMN … TYPE, ALTER TABLE … RENAME TO) Karıştırma kutusunda verilir.
// sqlcode() sek.js'te, NULLV sql2.js'te tanımlı. no: 22 sadece sıralama ve test adresi (#/test/22) içindir.

SECTIONS.push({
  no: 22,
  label: 'SQL 13',
  title: 'Tabloyu değiştirmek (ALTER, DROP, TRUNCATE)',
  en: 'Database Programming with SQL, Section 13',
  quizSub: 'SQL Section 13 quiz',
  desc: 'Tablonun kendisini değiştirmeyi öğreneceksin: kolon eklemek, değiştirmek ve silmek, tabloyu silmek, boşaltmak, adını değiştirmek ve tabloya yorum eklemek.',
  lessons: [
    // -------------------------------------------------------------- SQL 13-3
    {
      id: 'sql-13-3',
      label: 'SQL 13-3',
      title: 'Tabloyu değiştirmek',
      en: 'Modifying a Table',
      html: `
${h2('Tablonun kendisini değiştirmek')}
<p>Veritabanları sürekli değişir; değiştirilemeselerdi pek işe yaramazlardı. Şimdiye kadar tablolardaki satırları değiştirdin. Tablonun kendisini değiştirmek, adını değiştirmek, boşaltmak ya da tamamen silmek için DDL komutlarını kullanırsın.</p>
${term(`DDL`, `Tabloyu değiştiren komutlar`, `<p>DDL komutları verinin değil tablonun kendisi üzerinde çalışır: ALTER tabloyu değiştirir, DROP siler, RENAME adını değiştirir, TRUNCATE de içini boşaltır.</p>`, {
  exam: `The DDL commands are used to alter, rename, empty, or simply eliminate a table altogether`,
})}

${h2('ALTER TABLE')}
${term(`ALTER TABLE`, `Tablonun yapısını değiştirmek`, `<p>ALTER TABLE ile yeni kolon ekler, var olan kolonu değiştirir, bir kolona DEFAULT değer verir ya da kolonu silersin.</p>`, {
  star: true,
  exam: `ALTER TABLE statements are used to add a new column, modify an existing column, define a DEFAULT value for a column, drop a column`,
})}

${h2('Kolon eklemek')}
${term(`ADD`, `Yeni kolon eklemek`, `<p>Yeni eklenen kolon her zaman tablonun <b>son</b> kolonu olur, nerede duracağını seçemezsin; tabloda satır varsa yeni kolon bu satırlarda başta NULL’dır.</p>`, {
  star: true,
  exam: `A newly added column always becomes the last column of the table`,
  more: `<p>Kolonu DEFAULT ile eklersen var olan satırlara NULL yerine o değer girer.</p>`,
})}
${sql(`ALTER TABLE my_cd_collection
ADD release_date DATE DEFAULT CURRENT_DATE;

ALTER TABLE my_friends
ADD favorite_game varchar(30);`)}
${mix('ADD’in yazımı', `Oracle’da kolon parantez içinde yazılır ve birden fazla kolon virgülle ayrılır: ${sqlcode('ADD (release_date DATE DEFAULT SYSDATE)')}. PostgreSQL’de parantez yazılmaz, her kolon kendi ADD’iyle eklenir (${sqlcode('ADD a varchar(10), ADD b varchar(10)')}); SYSDATE yerine de CURRENT_DATE yazılır.`)}

${h2('Kolonu değiştirmek')}
<p>Bir kolonun veri tipini, boyutunu ve DEFAULT değerini değiştirebilirsin. Oracle’daki kurallar şunlar:</p>
<ul>
  <li>Sayı kolonunun genişliğini ya da precision’ını artırabilirsin; metin kolonunun genişliğini de artırabilirsin.</li>
  <li>Sayı kolonunu daraltmak için kolonun tamamen NULL ya da tablonun boş olması gerekir.</li>
  <li>VARCHAR kolonunu, içindeki en uzun değerin uzunluğuna kadar daraltabilirsin.</li>
  <li>Veri tipini sadece kolon NULL’larla doluysa değiştirebilirsin. CHAR ile VARCHAR2 arasında ise kolon NULL’sa ya da boyutu içindeki değerlerden küçük olmayacaksa geçebilirsin.</li>
  <li>DEFAULT değerini değiştirmek sadece bundan sonraki INSERT’leri etkiler.</li>
</ul>
<p>${sqlcode('mod_emp')} tablosunun kolonları ${sqlcode('last_name VARCHAR2(20)')} ve ${sqlcode('salary NUMBER(8,2)')} olsun. Hangi değişiklik yapılabilir?</p>
${table(['Oracle’da', 'Yapılabilir mi?'], [
  [sqlcode('MODIFY (last_name VARCHAR2(30))'), 'Her zaman; kolon genişliyor.'],
  [sqlcode('MODIFY (last_name VARCHAR2(10))'), 'Sadece kolon boşsa ya da en uzun soyadı en fazla 10 karakterse.'],
  [sqlcode('MODIFY (salary NUMBER(10,2))'), 'Her zaman; precision artıyor.'],
  [sqlcode('MODIFY (salary NUMBER(8,2) DEFAULT 50)'), 'Her zaman; sadece DEFAULT ekleniyor.'],
])}
${mix('MODIFY ve PostgreSQL', `MODIFY sadece Oracle’da vardır. PostgreSQL’de tip ${sqlcode('ALTER TABLE mod_emp ALTER COLUMN last_name TYPE varchar(30);')}, DEFAULT da ${sqlcode('ALTER TABLE mod_emp ALTER COLUMN salary SET DEFAULT 50;')} ile değiştirilir. PostgreSQL daraltmaya değerler sığıyorsa izin verir; sığmıyorsa “value too long for type character varying(10)” hatası verir.`)}

${h2('Kolonu silmek')}
${term(`DROP COLUMN`, `Kolonu silmek`, `<p>İçinde veri olan bir kolonu da silebilirsin; ama silinen kolonun verileri geri getirilemez.</p>`, {
  star: true,
  exam: `Once a column is dropped, the data values in it cannot be recovered`,
  more: `<p>Büyük bir tabloda DROP COLUMN uzun sürebilir, çünkü veritabanının her satırdan o kolonun değerini silmesi gerekir.</p>`,
})}
${sql(`ALTER TABLE my_cd_collection
DROP COLUMN release_date;`)}
<p>Oracle’da bir seferde sadece bir kolon silinebilir ve tablonun bütün kolonlarını silemezsin, en az bir kolon kalmalıdır.</p>
${mix('DROP COLUMN ve PostgreSQL', `PostgreSQL’de tek komutta birden fazla kolon silebilirsin (${sqlcode('DROP COLUMN a, DROP COLUMN b')}) ve PostgreSQL tablonun bütün kolonlarını silmene de izin verir.`)}
${term(`SET UNUSED`, `Kolonu kullanılmaz yapmak`, `<p>Büyük bir tablodan kolon silmek uzun sürdüğü için Oracle’da kolonu SET UNUSED ile kullanılmaz olarak işaretleyebilirsin; değerler veritabanında kalır ama hiçbir şekilde erişilemez, yani kolon silinmiş gibi olur.</p>`, {
  star: true,
  exam: `A quicker alternative is to mark the column as unusable; the column values remain in the database but cannot be accessed in any way`,
  more: `<p>Kullanılmaz yapılan kolonla aynı adda yeni bir kolon da ekleyebilirsin; eski kolon oradadır ama görünmez. SET UNUSED disk alanını geri vermez. ${sqlcode('ALTER TABLE copy_employees DROP UNUSED COLUMNS;')} kullanılmaz olarak işaretlenmiş bütün kolonları gerçekten siler ve alanı geri kazandırır; bu kalıcıdır, geri alınamaz.</p>`,
})}
${sql(`ALTER TABLE copy_employees
SET UNUSED (email);`)}
${mix('SET UNUSED ve PostgreSQL', `SET UNUSED ve DROP UNUSED COLUMNS sadece Oracle’da vardır; PostgreSQL’de “syntax error” verir.`)}

${h2('DROP TABLE')}
${term(`DROP TABLE`, `Tabloyu silmek`, `<p>DROP TABLE tabloyu tamamen siler: bütün verisi ve tablonun tanımı gider; veritabanı sana sormadan tabloyu hemen siler.</p>`, {
  star: true,
  exam: `All data is deleted from the table and the table's description is removed from the Data Dictionary`,
  more: `<p>Tabloyla birlikte ona ait index’ler de silinir. Tabloyu sadece onu oluşturan kişi ya da DROP ANY TABLE yetkisi olan biri (genellikle DBA) silebilir.</p>`,
})}
${sql(`DROP TABLE copy_employees;`)}
${term(`FLASHBACK TABLE`, `Silinen tabloyu geri getirmek`, `<p>Oracle’da silinen tablolar her kullanıcının geri dönüşüm kutusuna (recycle bin) gider; tabloyu yanlışlıkla sildiysen ${sqlcode('FLASHBACK TABLE copy_employees TO BEFORE DROP;')} ile verisiyle birlikte geri getirebilirsin.</p>`, {
  star: true,
  exam: `FLASHBACK TABLE tablename TO BEFORE DROP;`,
  more: `<p>Bu komut yanlışlıkla silinen bir tabloyu, view’ı ya da index’i geri getirebilir; tabloyla birlikte silinen index’ler de geri gelir. Hangi nesnelerin geri getirilebileceğini USER_RECYCLEBIN view’ından görürsün; geri getirilen tablo artık orada görünmez. Tabloyu geri dönüşüm kutusuna uğratmadan tamamen silmek için ${sqlcode('DROP TABLE copy_employees PURGE;')} yazarsın; PURGE ile silinen tablo FLASHBACK ile geri gelmez.</p>`,
})}
${mix('Geri dönüşüm kutusu ve PostgreSQL', `PostgreSQL’de geri dönüşüm kutusu yoktur; FLASHBACK TABLE ve PURGE “syntax error” verir. PostgreSQL’de DROP TABLE ile silinen tablo geri getirilemez.`)}

${h2('RENAME')}
${term(`RENAME`, `Tablonun adını değiştirmek`, `<p>Tablonun adını değiştirmek için RENAME kullanırsın; bunu sadece tablonun sahibi ya da DBA yapabilir.</p>`, {
  exam: `RENAME old_name TO new_name;`,
})}
${sql(`ALTER TABLE my_cd_collection
RENAME TO my_music;`)}
${mix('RENAME ve PostgreSQL', `Oracle’da ${sqlcode('RENAME my_cd_collection TO my_music;')} yazılır. PostgreSQL’de tek başına RENAME komutu yoktur, “syntax error” verir; yukarıdaki gibi ${sqlcode('ALTER TABLE … RENAME TO')} yazılır.`)}

${h2('TRUNCATE')}
${term(`TRUNCATE`, `Tabloyu boşaltmak`, `<p>TRUNCATE tablonun bütün satırlarını siler ve tablonun kullandığı alanı geri verir; DELETE de satırları siler ama alanı geri vermez.</p>`, {
  star: true,
  exam: `Truncating a table removes all rows from a table and releases the storage space used by that table`,
  more: `<p>Tabloyu boşaltmak için tablonun sahibi olmalı ya da DROP ANY TABLE yetkin olmalıdır.</p>`,
})}
${sql(`TRUNCATE TABLE copy_employees;`)}
<p>TRUNCATE, DELETE’ten hızlıdır, çünkü geri alma (rollback) bilgisi tutmaz. Bu yüzden Oracle’da TRUNCATE ile silinen satırları geri alamazsın.</p>
${mix('TRUNCATE ve PostgreSQL', `PostgreSQL’de TRUNCATE bir işlemin (BEGIN … ROLLBACK) içindeyse ROLLBACK ile geri alınabilir.`)}

${h2('COMMENT ON TABLE')}
${term(`COMMENT ON TABLE`, `Tabloya yorum eklemek`, `<p>COMMENT ile bir tabloya, kolona ya da view’a en fazla 2000 karakterlik bir açıklama ekleyebilirsin.</p>`, {
  exam: `COMMENT ON TABLE tablename | COLUMN table.column IS 'place your comment here';`,
})}
${sql(`COMMENT ON TABLE employees
IS 'Western Region only';`)}
<p>Yorumu silmek için boş tırnak yazarsın: ${sqlcode("COMMENT ON TABLE employees IS '';")} Oracle’da yorumları ${sqlcode('SELECT table_name, comments FROM user_tab_comments;')} ile görürsün.</p>
${mix('Yorumu görmek', `user_tab_comments Oracle’a özeldir. PostgreSQL’de tablonun yorumunu psql’de ${sqlcode('\\dt+ employees')} ile görürsün.`)}

${h2('FLASHBACK QUERY')}
${mix('FLASHBACK QUERY ve PostgreSQL', `FLASHBACK QUERY ve VERSIONS sadece Oracle’da vardır; PostgreSQL’de “syntax error” verir. Kavramı bilmen yeterli.`)}
${term(`FLASHBACK QUERY`, `Satırın eski hâllerine bakmak`, `<p>Bir tablodaki veri yanlışlıkla değiştirilip COMMIT edildiyse, Oracle’da FLASHBACK QUERY ile satırların değişiklikten önceki hâline bakabilir ve bir satırın zaman içindeki sürümlerini karşılaştırabilirsin.</p>`, {
  star: true,
  exam: `You can look at older versions of data by using the VERSIONS clause in a SELECT statement`,
  more: `<p>Oracle veriyi değiştirirken eski hâlinin bir kopyasını UNDO tablespace denen özel bir yerde saklar: UPDATE’te kolonun eski değerini, DELETE’te bütün satırı tutar, INSERT’te ise hiçbir şey tutmaz.</p>`,
})}
${sql(`SELECT employee_id, first_name || ' ' || last_name AS "NAME",
  versions_operation AS "OPERATION",
  versions_starttime AS "START_DATE",
  versions_endtime AS "END_DATE", salary
FROM employees
  VERSIONS BETWEEN SCN MINVALUE AND MAXVALUE
WHERE employee_id = 1;`)}
<p>SCN (System Change Number), veritabanındaki bir anı kesin olarak gösteren ve veritabanının kendisinin sırayla artırdığı bir sayıdır. 1 numaralı çalışan eklendikten, maaşı 1 yapıldıktan ve sonra silindikten sonra bu sorgu şunu gösterir:</p>
${dbTable('Oracle’da hazırlanan rapor', ['EMPLOYEE_ID', 'NAME', 'OPERATION', 'START_DATE', 'END_DATE', 'SALARY'], [
  ['1', 'Natacha Hansen', 'D', '07-SEP-1998 07.00.10 AM', '-', '1'],
  ['1', 'Natacha Hansen', 'U', '07-SEP-1998 06.57.01 AM', '07-SEP-1998 07.00.10 AM', '1'],
  ['1', 'Natacha Hansen', 'I', '07-SEP-1998 06.51.58 AM', '07-SEP-1998 06.57.01 AM', '12000'],
], [], { note: `I ekleme (insert), U güncelleme (update), D silme (delete) demek. Satır silindiği için normal bir SELECT hiçbir şey döndürmez; bu sürümleri sadece VERSIONS ile görebilirsin ve eski değerlere bakarak veriyi geri yükleyebilirsin.` })}
`,
    },
  ],
});
