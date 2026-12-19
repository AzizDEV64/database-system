// Trigger bölümü. Hoca sınavdaki zor sorunun bu konudan geleceğini söyledi (2026-12-19); slaytı yok.
// Kullanıcı PDF'siz hazırlanmasını istedi: içerik PostgreSQL'in trigger kurallarından yazıldı, bütün komutlar gerçek PostgreSQL'de denendi.
// sqlcode() sek.js'te tanımlı. no: 40 sadece sıralama ve test adresi (#/test/40) içindir; gelecek SQL bölümleri (bölüm + 9) önüne girsin diye büyük seçildi.

SECTIONS.push({
  no: 40,
  label: 'Trigger',
  title: 'Kendiliğinden çalışan kod',
  en: 'Triggers in PostgreSQL',
  quizSub: 'Trigger quiz',
  source: 'Bu dersin hocadan gelen bir dosyası yok; PostgreSQL’in trigger kurallarından hazırlandı. Derste tuttuğun notlarla karşılaştır.',
  desc: 'Hocanın zor soru soracağını söylediği konu. Trigger yazmayı, BEFORE ile AFTER’ı, OLD ile NEW’i ve bir trigger sorusunun sonucunu adım adım bulmayı öğreneceksin.',
  lessons: [
    // -------------------------------------------------------------- Trigger 1
    {
      id: 'trigger-1',
      label: 'Trigger 1',
      title: 'Trigger nedir, nasıl yazılır?',
      en: 'Creating Triggers',
      html: `
${term(`Trigger`, `Tetikleyici`, `<p>Trigger, bir tabloda INSERT, UPDATE ya da DELETE yapıldığında veritabanının kendiliğinden çalıştırdığı koddur; onu sen çağırmazsın.</p>`, {
  star: true,
  exam: `A trigger automatically executes a function when a certain event (INSERT, UPDATE or DELETE) occurs on a table`,
  more: `<p>Trigger en çok üç iş için kullanılır: yapılan değişikliklerin kaydını tutmak, hatalı veriyi engellemek ve başka bir tablodaki bilgiyi güncel tutmak.</p>`,
})}
<p>PostgreSQL’de trigger iki parçadan oluşur ve bu sırayla yazılır:</p>
${steps([
  ['Trigger fonksiyonu', 'Ne yapılacağını söyler.'],
  ['CREATE TRIGGER komutu', 'Bu fonksiyonun hangi tabloda ve ne zaman çalışacağını söyler.'],
])}

${h2('Örnek: maaş değişikliklerini kaydetmek')}
<p>Bir çalışanın maaşı değiştiğinde eski ve yeni maaşın salary_log tablosuna kendiliğinden yazılmasını istiyoruz. Önce kayıt tablosunu oluşturalım:</p>
${sql(`CREATE TABLE salary_log(
  employee_id numeric(6,0),
  old_salary  numeric(8,0),
  new_salary  numeric(8,0)
);`)}
${term(`Trigger function`, `Trigger fonksiyonu`, `<p>Trigger fonksiyonu yapılacak işi içerir; parantezinin içi boştur ve RETURNS TRIGGER diye tanımlanır.</p>`, {
  star: true,
  exam: `A trigger function takes no arguments and has the return type TRIGGER`,
})}
${sql(`CREATE FUNCTION log_salary()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO salary_log
  VALUES (OLD.employee_id, OLD.salary, NEW.salary);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;`)}
<ul>
  <li><b>$$ … $$</b> fonksiyonun kodunun nerede başlayıp nerede bittiğini gösterir.</li>
  <li><b>BEGIN … END;</b> arasına yapılacak işler yazılır, her işin sonuna noktalı virgül konur.</li>
  <li><b>RETURN</b> satırı zorunludur; yazmazsan fonksiyon çalıştığında hata alırsın.</li>
  <li><b>LANGUAGE plpgsql</b> kodun PostgreSQL’in kendi programlama dili olan PL/pgSQL ile yazıldığını söyler.</li>
</ul>
${more(`<p>Fonksiyonda değişken kullanacaksan BEGIN’den önce DECLARE yazıp değişkeni orada tanımlarsın. CREATE OR REPLACE FUNCTION yazarsan, aynı adda bir fonksiyon varsa hata almaz, onu yenisiyle değiştirirsin.</p>`)}
${term(`CREATE TRIGGER`, `Trigger’ı tabloya bağlamak`, `<p>CREATE TRIGGER, fonksiyonu bir tabloya ve bir olaya bağlar; fonksiyonun daha önce oluşturulmuş olması gerekir.</p>`, {
  star: true,
  exam: `The trigger function must be defined before the trigger itself can be created`,
})}
${sql(`CREATE TRIGGER salary_changed
AFTER UPDATE ON employees
FOR EACH ROW
EXECUTE FUNCTION log_salary();`)}
<p>Bu komut şunu söyler: “employees tablosunda UPDATE yapıldıktan sonra, etkilenen her satır için log_salary fonksiyonunu çalıştır.” Son satırda EXECUTE PROCEDURE yazıldığını da görebilirsin; aynı işi yapar.</p>
<p>Şimdi Mourgos’un 5800 olan maaşını değiştirelim:</p>
${sql(`UPDATE employees
SET salary = 6000
WHERE employee_id = 124;`)}
${dbTable('salary_log', ['employee_id', 'old_salary', 'new_salary'], [['124', '5800', '6000']], [], {
  note: `salary_log’a hiç INSERT yazmadık; bu satırı trigger ekledi.`,
})}

${h2('OLD ve NEW')}
${term(`OLD and NEW`, `Satırın eski ve yeni hâli`, `<p>OLD satırın değişiklikten önceki, NEW ise değişiklikten sonraki hâlidir; kolonlarına OLD.salary ve NEW.salary gibi ulaşırsın.</p>`, {
  star: true,
  exam: `OLD holds the row before the change, NEW holds the row after the change`,
})}
${table(['Olay', 'OLD', 'NEW'], [
  ['INSERT', 'Yok (NULL)', 'Eklenen satır'],
  ['UPDATE', 'Satırın eski hâli', 'Satırın yeni hâli'],
  ['DELETE', 'Silinen satır', 'Yok (NULL)'],
])}
<p>Bunu ezberlemene gerek yok: yeni eklenen satırın eski hâli, silinen satırın da yeni hâli olamaz.</p>

${h2('BEFORE ve AFTER')}
${term(`BEFORE trigger`, `İşlemden önce çalışan`, `<p>BEFORE trigger, satır tabloya yazılmadan önce çalışır; bu yüzden veriyi kontrol edebilir, değiştirebilir ya da işlemi durdurabilir.</p>`, {
  star: true,
  exam: `A BEFORE trigger can check or modify the data before it is inserted or updated`,
})}
${term(`AFTER trigger`, `İşlemden sonra çalışan`, `<p>AFTER trigger, işlem yapıldıktan sonra çalışır; kayıt tutmak ve başka tabloları güncellemek için kullanılır.</p>`, {
  star: true,
  exam: `An AFTER trigger is used to log changes or update other tables`,
  more: `<p>INSTEAD OF adında üçüncü bir seçenek daha vardır: işlemin yerine çalışır ve tablolarda değil, sadece view’larda kullanılır.</p>`,
})}
${mix('BEFORE ve AFTER', `Kaydedilecek değeri değiştirmek istiyorsan <b>BEFORE</b> yazmalısın. <b>AFTER</b> çalıştığında satır çoktan yazılmıştır, NEW’i değiştirmen tabloyu etkilemez.`)}

${h2('FOR EACH ROW ve FOR EACH STATEMENT')}
${term(`FOR EACH ROW`, `Her satır için`, `<p>FOR EACH ROW yazılan trigger, komutun etkilediği her satır için bir kez çalışır; komut hiçbir satırı etkilemezse hiç çalışmaz.</p>`, {
  star: true,
  exam: `A row-level trigger fires once for every row affected by the statement`,
})}
${term(`FOR EACH STATEMENT`, `Her komut için`, `<p>FOR EACH STATEMENT yazılan trigger, komut kaç satırı etkilerse etkilesin sadece bir kez çalışır; hiç satır etkilenmese bile çalışır.</p>`, {
  star: true,
  exam: `A statement-level trigger fires once per statement, regardless of the number of rows affected`,
})}
<p>50 numaralı departmanda beş çalışan var. Hepsine tek bir komutla 100 zam yapalım:</p>
${sql(`UPDATE employees
SET salary = salary + 100
WHERE department_id = 50;`)}
${dbTable('salary_log', ['employee_id', 'old_salary', 'new_salary'], [['124', '5800', '6000'], ['141', '3500', '3600'], ['142', '3100', '3200'], ['143', '2600', '2700'], ['144', '2500', '2600'], ['124', '6000', '6100']], [1, 2, 3, 4, 5], {
  note: `Trigger FOR EACH ROW olduğu için beş kez çalıştı ve beş yeni satır ekledi. FOR EACH STATEMENT olsaydı bir kez çalışırdı.`,
})}
${mix('hiçbirini yazmazsan', `İkisini de yazmazsan PostgreSQL <b>FOR EACH STATEMENT</b> kabul eder. Bu durumda OLD ve NEW NULL olur; satırın değerlerine bakacaksan <b>FOR EACH ROW</b> yazmalısın.`)}
`,
    },
    // -------------------------------------------------------------- Trigger 2
    {
      id: 'trigger-2',
      label: 'Trigger 2',
      title: 'Trigger örnekleri ve soru çözümü',
      en: 'Using Triggers',
      html: `
${h2('Hatalı işlemi engellemek')}
${term(`RAISE EXCEPTION`, `Hata verip durdurmak`, `<p>RAISE EXCEPTION, yazdığın mesajla hata verir ve çalışan komutu tamamen iptal eder.</p>`, {
  star: true,
  exam: `RAISE EXCEPTION reports an error and aborts the statement`,
})}
<p>Bu trigger bir çalışanın maaşının düşürülmesine izin vermez. Şart yazmak için IF … THEN … END IF; kullanılır:</p>
${sql(`CREATE FUNCTION check_salary()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.salary < OLD.salary THEN
    RAISE EXCEPTION 'Salary cannot be decreased';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER no_salary_cut
BEFORE UPDATE ON employees
FOR EACH ROW
EXECUTE FUNCTION check_salary();`)}
<p>King’in maaşını 24000’den 20000’e indirmeye çalışalım:</p>
${sql(`UPDATE employees
SET salary = 20000
WHERE employee_id = 100;`)}
<p>“Salary cannot be decreased” hatası alırsın ve maaş 24000 kalır. Komut birden fazla satırı değiştiriyorsa, tek bir satırdaki hata hepsini iptal eder.</p>
${mix('Trigger ve CHECK', `<b>CHECK</b> sadece satırın yeni hâline bakar, mesela salary > 0 gibi. Eski değerle karşılaştırmak ya da başka bir tabloya bakmak için <b>trigger</b> gerekir.`)}

${h2('Veriyi kaydetmeden düzeltmek')}
<p>BEFORE trigger’da NEW’in bir kolonuna yeni değer verirsen tabloya o değer yazılır. PL/pgSQL’de değer atamak için <b>:=</b> kullanılır:</p>
${sql(`CREATE FUNCTION upper_job()
RETURNS TRIGGER AS $$
BEGIN
  NEW.job_id := UPPER(NEW.job_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER job_to_upper
BEFORE INSERT OR UPDATE ON employees
FOR EACH ROW
EXECUTE FUNCTION upper_job();`)}
<p>Artık job_id’ye 'st_man' yazsan bile tabloya 'ST_MAN' kaydedilir. Bir trigger’ı birden fazla olaya bağlamak için olayların arasına OR yazılır.</p>

${h2('RETURN neyi değiştirir?')}
${term(`RETURN value`, `Fonksiyonun döndürdüğü satır`, `<p>BEFORE … FOR EACH ROW trigger’ında INSERT ve UPDATE için döndürdüğün satır kaydedilir; NULL döndürürsen o satırın işlemi hata vermeden atlanır.</p>`, {
  star: true,
  exam: `If a BEFORE row-level trigger returns NULL, the operation for that row is skipped`,
})}
${table(['Trigger', 'Ne yazılır?'], [
  ['BEFORE INSERT ya da UPDATE', 'RETURN NEW'],
  ['BEFORE DELETE', 'RETURN OLD'],
  ['AFTER', 'Dönen değere bakılmaz; NEW, OLD ya da NULL olabilir'],
])}
${mix('BEFORE DELETE’te RETURN NEW', `DELETE’te NEW NULL’dır. <b>RETURN NEW</b> yazarsan NULL döndürmüş olursun ve satır silinmez, üstelik hata da almazsın. Satırın silinmesi için <b>RETURN OLD</b> yazmalısın.`)}

${h2('Başka bir tabloyu güncel tutmak')}
<p>dept_count tablosunda 50 ve 60 numaralı departmanların çalışan sayısı dursun:</p>
${sql(`CREATE TABLE dept_count AS
  SELECT department_id,
         COUNT(*) AS emp_count
  FROM employees
  WHERE department_id IN (50, 60)
  GROUP BY department_id;`)}
${dbTable('dept_count', ['department_id', 'emp_count'], [['50', '5'], ['60', '3']], [], {
  note: `50 numaralı departmanda 5, 60 numaralı departmanda 3 çalışan var.`,
})}
${term(`TG_OP`, `Hangi işlem yapıldı?`, `<p>TG_OP, trigger’ı çalıştıran işlemin adını verir: 'INSERT', 'UPDATE' ya da 'DELETE'; böylece tek bir fonksiyon her işlem için farklı davranabilir.</p>`, {
  star: true,
  exam: `TG_OP contains the operation for which the trigger was fired: INSERT, UPDATE or DELETE`,
})}
${sql(`CREATE FUNCTION update_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE dept_count
    SET emp_count = emp_count + 1
    WHERE department_id = NEW.department_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE dept_count
    SET emp_count = emp_count - 1
    WHERE department_id = OLD.department_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER count_employees
AFTER INSERT OR DELETE ON employees
FOR EACH ROW
EXECUTE FUNCTION update_count();`)}
<p>INSERT’te departmanı NEW’den, DELETE’te OLD’dan aldığımıza dikkat et. Şimdi 50 numaralı departmandan Vargas’ı silelim:</p>
${sql(`DELETE FROM employees
WHERE employee_id = 144;`)}
${dbTable('dept_count', ['department_id', 'emp_count'], [['50', '4'], ['60', '3']], [0], {
  note: `50 numaralı departmanın sayısı kendiliğinden 5’ten 4’e indi. Trigger AFTER olduğu için RETURN NULL silmeyi engellemedi.`,
})}

${h2('Trigger’ın ne zaman çalışacağını daraltmak')}
${term(`UPDATE OF column`, `Sadece o kolon için`, `<p>UPDATE OF salary yazarsan trigger sadece SET kısmında salary geçen UPDATE’lerde çalışır.</p>`, {
  exam: `The trigger fires only if at least one of the listed columns is mentioned as a target of the UPDATE command`,
})}
${term(`WHEN condition`, `Sadece şart doğruysa`, `<p>WHEN’den sonra parantez içinde bir şart yazarsan trigger sadece o şart doğru olduğunda çalışır.</p>`, {
  exam: `A WHEN condition determines whether the trigger function will actually be executed`,
})}
<p>Bu trigger log_salary’yi sadece maaş arttığında çalıştırır:</p>
${sql(`CREATE TRIGGER salary_increased
AFTER UPDATE OF salary ON employees
FOR EACH ROW
WHEN (NEW.salary > OLD.salary)
EXECUTE FUNCTION log_salary();`)}

${h2('Trigger’ı silmek ve kapatmak')}
${term(`DROP TRIGGER`, `Trigger’ı silmek`, `<p>DROP TRIGGER ile trigger’ı silerken ON ile tablonun adını da yazman gerekir; trigger silinir ama fonksiyonu durur.</p>`, {
  star: true,
  exam: `DROP TRIGGER name ON table_name`,
})}
${sql(`DROP TRIGGER salary_increased
ON employees;`)}
<p>Silmeden geçici olarak kapatmak için DISABLE, yeniden açmak için ENABLE yazarsın:</p>
${sql(`ALTER TABLE employees
DISABLE TRIGGER salary_changed;

ALTER TABLE employees
ENABLE TRIGGER salary_changed;`)}

${h2('Trigger sorusu nasıl çözülür?')}
<p>Sana bir trigger ile bir komut verilip “tabloda ne olur?” diye sorulursa şu sırayla git:</p>
${steps([
  ['Olay tutuyor mu?', 'Komutun tablosu ve işlemi trigger’ınkiyle aynı mı, ona bak. AFTER UPDATE yazan bir trigger INSERT’te çalışmaz.'],
  ['Kaç kez çalışır?', 'FOR EACH ROW ise WHERE’e uyan satırları say. FOR EACH STATEMENT ise bir kez çalışır.'],
  ['OLD ve NEW ne?', 'Her satır için eski ve yeni değeri yaz.'],
  ['Şart doğru mu?', 'WHEN ya da IF varsa değerleri yerine koyup bak. RAISE EXCEPTION çalışırsa komutun hiçbir etkisi kalmaz.'],
  ['Ne döndürüyor?', 'BEFORE … FOR EACH ROW trigger’ında NULL dönerse o satır atlanır. AFTER trigger’da dönen değere bakma.'],
])}
`,
    },
  ],
});
