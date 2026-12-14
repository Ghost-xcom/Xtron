/* ============================================================
   AGRISTACK GUIDING MODEL — script.js
   XtronChat with NLP integration (nlp.js must load first)
   ============================================================ */

class XtronChat {
    constructor() {
        this.messagesContainer = document.getElementById('messagesContainer');
        this.messageInput = document.getElementById('messageInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.quickBtns = document.querySelectorAll('.quick-btn');
        this.promptsBtn = document.getElementById('promptsBtn');
        this.promptsDropdown = document.getElementById('promptsDropdown');

        this.promptsList = {
            "Database Queries": {
                "Number of ROR": "query for number of ror",
                "Number of Plots": "query for number of plots",
                "Table Schema": "query for table schema",
                "Govt Lands": "query for Govt Lands",
                "View Records": "query to view records",
                "Records with LGD": "query to get lgd code",
                "Records with agriculture Aadharno ": "query for aadhar records",
                "Aadhar Seeded": "query for aaadhar seeded",
                "Single/Joint Ownership": "query to view single n joint",
                "Single/Joint Count": "query to view single n joint as count",
                "Top 10 Less Plots": "query to view top 10 less plots",
                "Check Duplicate ROR": "query to check duplicate ror",
                "Properties Between Years": "query to get number of property between years",
                "Mutation Count": "Query for Mutation Count",
                "Registration Count": "Query for Registration Count",
                "Single Khasra Khatiyan": "query to get find all khatiyan that are linked to exactly one unique khasra",
                "Gender-wise Plots": "query to get genderwise plots",
                "Total Area": "Query for Total Area",
                "DCS relevant query": "query to get dec relevant data",
                "Intact mother plots": "query for intact plots",
                "Broken mother plots": "find broken mother plots",
                "Agricultural plots": "query for agriculture plots"
            },
            "Tools": {
                "Excel Ownership Formula": "excel formula single or joint",
                "Programmers WiFi": "programmers wifi password",
                "Suntaley WiFi": "suntaley wifi password",
                "Hathway WiFi": "dilrmp_hathway wifi password",
                "Excel Number of Owners": "excel formula for number of owners",
                "Gatishakti": "gatishakti"
            },
            "Scripts": {
                "Count features of all the shapefiles": "python script to count feature",
                "Main server table to CSV": "shell script for Mainserver CSV",
                "Bhunaksha server table to CSV": "shell script for Bhunakshaserver CSV",
                "CSV automater": "python code for csv automater"
            }
        };

        // ⚠️ UTF-8 strings — save this file as UTF-8 without BOM
        this.complexMemory = [
            {
                id: 'ror_count',
                keywords: [['ror', 'khatiyan'], ['count', 'number', 'how many', 'total']],
                response: "📊 **Query for Number of ROR:**\n\n```sql\nSELECT count(distinct a.KhatiyanNo), d.LocationName\nFROM lr_Khatiyan as a \nINNER JOIN lr_Khasra as b ON a.LocationCode=b.LocationCode AND a.KhatiyanNo=b.KhatiyanNo\nINNER JOIN c_lr_Location as d ON a.LocationCode=d.LocationCode\nWHERE (b.Mflag is null or b.mflag='N')\nGROUP BY d.LocationName;\n```"
            },
            {
                id: 'plot_count',
                keywords: [['plot', 'plots', 'khasra'], ['count', 'number', 'total', 'how many']],
                response: "📈 **Query for Number of Plots:**\n\n```sql\nSELECT \n    d.LocationName,\n    COUNT(DISTINCT b.KhasraNumber) AS TotalPlots\nFROM lr_Khatiyan a\nINNER JOIN lr_Khasra b \n    ON a.LocationCode = b.LocationCode \n    AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d\n    ON a.LocationCode = d.LocationCode\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N')\nGROUP BY d.LocationName\nORDER BY d.LocationName;\n```"
            },
            {
                id: 'owner_count',
                keywords: [['owner', 'owners'], ['count', 'number', 'how many']],
                exclude: ['excel', 'formula'],
                response: "👤 **Query for Owner Count:**\n\n```sql\nSELECT \n    d.LocationName,\n    COUNT(DISTINCT a.OwnerName) AS TotalOwners\nFROM lr_Khatiyan a\nINNER JOIN lr_Khasra b \n    ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d \n    ON a.LocationCode = d.LocationCode\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N')\nGROUP BY d.LocationName\nORDER BY d.LocationName;\n```"
            },
            {
                id: 'api_links',
                keywords: [['api', 'grvmr', 'farmer']],
                exclude: ['query'],
                response: "🔗 **API Links**\n\n• Farmer Registry (Active): `http://164.100.126.46/api/farmer`\n• Farmer Registry (History): `http://164.100.126.46/api/farmer/parent`\n• GRVMR: `http://164.100.126.58/api/grvmr`"
            },
            {
                id: 'non_mutated_plots',
                keywords: [['non mutated'], ['plot']],
                response: "📊 **Non Mutated Plots Query:**\n\n```sql\nSELECT\n    a.OwnerName, a.FathersName, a.KhatiyanNo, b.KhasraNumber, b.TotArea\nFROM lr_Khatiyan a \nINNER JOIN lr_Khasra b \n    ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d \n    ON a.LocationCode = d.LocationCode\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N') \n    AND a.LocationCode IN ('440101', '440102') /* Replace with your block codes */\n    AND b.KhasraNumber NOT LIKE '%/%'\n    AND b.KhasraNumber NOT IN (\n        SELECT DISTINCT \n            LEFT(k.KhasraNumber, CHARINDEX('/', k.KhasraNumber) - 1)\n        FROM lr_Khasra k\n        WHERE k.LocationCode IN ('440101', '440102')\n            AND k.KhasraNumber LIKE '%/%'\n    );\n```"
            },
            {
                id: 'agriculture_plots',
                keywords: [['agricultur'], ['plot']],
                response: "🌾 **Query to Get Agriculture Plots:**\n\n```sql\nSELECT\n    a.LocationCode, lgd.DistrictName, d.LocationName, lgd.SubDistrictName, lgd.VillageCode,\n    COUNT(DISTINCT b.KhasraNumber) AS TotalPlots\nFROM lr_Khatiyan a\nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d ON a.LocationCode = d.LocationCode\nINNER JOIN SC_LGD_MASTER lgd ON CONVERT(NVARCHAR(50), a.LocationCode) = lgd.LocationCode\nWHERE (b.Mflag IS NULL OR b.Mflag = N'N')\n    AND b.LandType IN (N'2132', N'2154', N'2128', N'4002', N'5006', N'9003', N'9005', N'9007', N'9013', N'9015', N'9016', N'9018', N'9020', N'9023', N'10001', N'10002', N'10003', N'11001', N'11002', N'11003', N'11004', N'12001', N'12002', N'12003', N'12004')\n    AND (a.OwnerName IS NULL OR a.OwnerName NOT LIKE N'%सरकार%')\n    AND (a.CasteCode IS NULL OR (a.CasteCode <> N'1203' AND a.CasteCode NOT LIKE N'40%'))\n    AND lgd.LocationCode <> N'46DA872A4F'\nGROUP BY a.LocationCode, lgd.DistrictName, d.LocationName, lgd.SubDistrictName, lgd.VillageCode\nORDER BY a.LocationCode;\n```"
            },
            {
                id: 'intact_plots',
                keywords: [['intact'], ['plot', 'mother']],
                response: "📊 **Query for Intact Plots (DCS):**\n\n```sql\nWITH AllPlots AS (\n    SELECT OwnerName, FathersName, KhatiyanNo, KhasraNumber, TotArea, LocationCode, LocationName, village_code\n    FROM DCS\n),\nMutatedPlots AS (\n    SELECT KhasraNumber, village_code,\n        CASE WHEN KhasraNumber LIKE '%/%' THEN LEFT(KhasraNumber, CHARINDEX('/', KhasraNumber) - 1) ELSE NULL END as MotherNumber\n    FROM AllPlots WHERE KhasraNumber LIKE '%/%'\n),\nBrokenMothers AS (\n    SELECT DISTINCT MotherNumber as BrokenKhasra, village_code\n    FROM MutatedPlots WHERE MotherNumber IS NOT NULL\n)\nSELECT ap.*, 'INTACT_MOTHER' as PlotStatus\nFROM AllPlots ap\nWHERE ap.KhasraNumber NOT LIKE '%/%'\n  AND ap.village_code = '260927'   /* Replace with your village code */\n  AND ap.KhasraNumber NOT IN (SELECT BrokenKhasra FROM BrokenMothers WHERE village_code = ap.village_code)\nORDER BY TRY_CAST(ap.KhasraNumber AS INT);\n```"
            },
            {
                id: 'broken_mother_plots',
                keywords: [['broken'], ['mother']],
                response: "📊 **Query to Find Broken Mother Plots:**\n\n```sql\nWITH AllPlots AS (\n    SELECT OwnerName, FathersName, KhatiyanNo, KhasraNumber, TotArea, LocationCode, LocationName, village_code\n    FROM DCS\n),\nMutatedPlots AS (\n    SELECT KhasraNumber, LocationCode,\n        CASE WHEN KhasraNumber LIKE '%/%' THEN LEFT(KhasraNumber, CHARINDEX('/', KhasraNumber) - 1) ELSE NULL END as MotherNumber\n    FROM AllPlots WHERE KhasraNumber LIKE '%/%'\n),\nBrokenMothers AS (\n    SELECT DISTINCT MotherNumber as BrokenKhasra, LocationCode\n    FROM MutatedPlots WHERE MotherNumber IS NOT NULL\n)\nSELECT ap.*, 'BROKEN_MOTHER' as PlotStatus\nFROM AllPlots ap\nWHERE ap.KhasraNumber NOT LIKE '%/%'\n  AND ap.LocationCode = '260953'   /* Replace with your LocationCode */\n  AND ap.KhasraNumber IN (SELECT BrokenKhasra FROM BrokenMothers bm WHERE bm.LocationCode = ap.LocationCode)\nORDER BY TRY_CAST(ap.KhasraNumber AS INT);\n```"
            },
            {
                id: 'aadhar_records',
                keywords: [['aadhar', 'aadhaar'], ['record', 'query']],
                response: "🆔 **Aadhar Linked Land Records Query**\n\n```sql\nSELECT DISTINCT\n    a.*, b.*, pi.ContactNo, saa.aadhar, saa.name\nFROM lr_Khatiyan a \nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nLEFT JOIN pa_PlotDetails pd ON pd.KhatiyanNo = a.KhatiyanNo\nLEFT JOIN pa_PropertyApplication ppa ON ppa.PropertyApplicationNo = pd.PropertyApplicationNo\nLEFT JOIN pa_Party pp ON pp.PropertyApplicationNo = ppa.PropertyApplicationNo\nLEFT JOIN pa_Individual pi ON pi.PartyNo = pp.PartyNo\nINNER JOIN SC_Aadhar_Agri saa ON pi.ContactNo = saa.phno\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N');\n```\n\n*For Aadhar only (no name):* same query but select `b.KhasraNumber, b.TotArea, pi.ContactNo, saa.aadhar` instead of `a.*, b.*`."
            },
            {
                id: 'aadhar_seeded',
                keywords: [['aadhar', 'aadhaar'], ['seeded', 'seed']],
                response: "🆔 **Query for Aadhar Seeded Records:**\n\n```sql\nSELECT DISTINCT( d.UID ), (d.FirstName + ' ' + d.MiddleName + ' ' + d.LastName) AS name, e.KhatiyanNo, d.IndividualNo\nFROM Application AS a \nINNER JOIN pa_PropertyApplication AS b ON a.ApplicationNo = b.ApplicationNo\nINNER JOIN pa_Party AS c ON b.PropertyApplicationNo = c.PropertyApplicationNo\nINNER JOIN pa_Individual AS d ON c.PartyNo = d.PartyNo\nINNER JOIN pa_PlotDetails AS e ON b.PropertyApplicationNo = e.PropertyApplicationNo\nWHERE b.LocationCode LIKE '230%' AND uid <> ' ';\n```"
            },
            {
                id: 'non_mutated_verification',
                keywords: [['non mutated'], ['verification', 'verify']],
                response: "🔍 **Non Mutated Verification Process:**\n\n1. Extract DCS data with the non-mutated query.\n2. Filter KhasraNumber containing `/` into a separate column.\n3. Extract number before `/` in Excel: `=LEFT(A1, FIND(\"/\", A1) - 1)`\n4. Compare against non-mutated list: `=IF(COUNTIF(B:B, A2)>0, \"Common\", \"Unique\")`\n5. ✅ Rule: **all non-mutated plots must show 'Unique'** — any 'Common' means it was mutated and must be removed."
            },
            {
                id: 'govt_lands',
                keywords: [['govt', 'government'], ['land', 'lands']],
                response: "🏛️ **Government Lands Acquisition Query:**\n\n```sql\nSELECT  \n    PO.OrganizationName AS Buyer, PP.CasteCode, LA.PurposeofAcquisition, PPA.MutationDate,\n    LCD.ChequeAmount, LCD.ChequeNumber, PR.ConsiderationValue AS SaleValue\nFROM la_Land_Acquisition LA\nLEFT JOIN pa_PropertyApplication PPA ON LA.PropertyApplicationNo = PPA.PropertyApplicationNo\nLEFT JOIN pr_PropertyRegistration PR ON PPA.PropertyApplicationNo = PR.PropertyApplicationNo\nLEFT JOIN pa_Party PP ON PPA.PropertyApplicationNo = PP.PropertyApplicationNo\nLEFT JOIN pa_Organization PO ON PP.PartyNo = PO.PartyNo\nLEFT JOIN la_chequedetail LCD ON LA.LandAcquisitionNo = LCD.LandAcquisitionNo\nWHERE PP.CasteCode = '1203';\n```"
            },
            {
                id: 'table_schema',
                keywords: [['table'], ['schema']],
                response: "📋 **Query for Table Schema:**\n\n```sql\nSELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH, IS_NULLABLE, NUMERIC_PRECISION, NUMERIC_SCALE\nFROM INFORMATION_SCHEMA.COLUMNS\nWHERE TABLE_NAME = 'your_table_name'\nORDER BY ORDINAL_POSITION;\n```"
            },
            {
                id: 'dcs_data',
                keywords: [['dcs'], ['relevant', 'data', 'query']],
                response: "📊 **Query for DCS Data Extraction:**\n\n```sql\nSELECT a.OwnerName, a.FathersName, a.KhatiyanNo, b.KhasraNumber, b.TotArea, a.LocationCode, d.LocationName\nFROM lr_Khatiyan a \nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d ON a.LocationCode = d.LocationCode\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N') AND a.LocationCode IN ();\n```"
            },
            {
                id: 'view_records',
                keywords: [['view', 'show'], ['record']],
                exclude: ['lgd'],
                response: "👁️ **Query to View Records:**\n\n```sql\nSELECT *\nFROM lr_Khatiyan a \nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d ON a.LocationCode = d.LocationCode\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N');\n```\n\n*Add your specific WHERE conditions at the end*"
            },
            {
                id: 'lgd_records',
                keywords: [['lgd'], ['code', 'record']],
                response: "🏷️ **Query to View Records with LGD Code:**\n\n```sql\nSELECT *\nFROM lr_Khatiyan a \nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d ON a.LocationCode = d.LocationCode\nINNER JOIN SC_LGD_MASTER lgd ON a.LocationCode = lgd.LocationCode\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N');\n```"
            },
            {
                id: 'single_joint',
                keywords: [['single', 'joint']],
                exclude: ['count', 'number', 'excel', 'formula'],
                response: "👥 **Query for Single/Joint Ownership:**\n\n```sql\nSELECT \n    a.OwnerName,\n    CASE \n        WHEN a.OwnerName LIKE '%,%' OR a.OwnerName LIKE '% र %' OR a.OwnerName LIKE '% अनि %' \n          OR a.OwnerName LIKE '% तथ़ %' OR a.OwnerName LIKE '%/%' OR a.OwnerName LIKE '% संग %' \n          OR a.OwnerName LIKE '% एेवं %'\n        THEN 'Joint' ELSE 'Single'\n    END AS OwnershipType\nFROM lr_Khatiyan a\nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N');\n```"
            },
            {
                id: 'single_joint_count',
                keywords: [['single', 'joint'], ['count', 'number']],
                exclude: ['excel', 'formula'],
                response: "📊 **Query for Single/Joint Count:**\n\n```sql\nSELECT \n    d.LocationName,\n    SUM(CASE \n        WHEN a.OwnerName LIKE '%,%' OR a.OwnerName LIKE '% र %' OR a.OwnerName LIKE '% अनि %' \n          OR a.OwnerName LIKE '% तथ़ %' OR a.OwnerName LIKE '%/%' OR a.OwnerName LIKE '% संग %' \n          OR a.OwnerName LIKE '% एेवं %'\n        THEN 1 ELSE 0 END) AS JointOwners,\n    COUNT(DISTINCT a.KhatiyanNo) AS TotalOwners\nFROM lr_Khatiyan a\nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d ON a.LocationCode = d.LocationCode\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N') AND a.LocationCode LIKE '2%'\nGROUP BY d.LocationName\nORDER BY d.LocationName;\n```"
            },
            {
                id: 'top10_less',
                keywords: [['top 10', 'least', 'less'], ['plot']],
                response: "🔝 **Query for Top 10 Blocks with Least Plots:**\n\n```sql\nSELECT a.LocationCode, d.LocationName, COUNT(DISTINCT b.KhasraNumber) AS KhasraCount\nFROM lr_Khatiyan a\nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d ON a.LocationCode = d.LocationCode\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N')\nGROUP BY a.LocationCode, d.LocationName\nORDER BY KhasraCount ASC\nOFFSET 0 ROWS FETCH NEXT 10 ROWS ONLY;\n```"
            },
            {
                id: 'duplicate_ror',
                keywords: [['duplicate'], ['ror', 'khatiyan', 'record']],
                response: "🔍 **Query to Check Duplicate ROR:**\n\n```sql\nSELECT a.KhatiyanNo, b.KhasraNumber, COUNT(*) as DuplicateCount\nFROM lr_Khatiyan a \nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N') AND a.LocationCode = '440104'\nGROUP BY a.KhatiyanNo, b.KhasraNumber\nHAVING COUNT(*) > 1;\n```\n\n*Change LocationCode as needed*"
            },
            {
                id: 'property_between_years',
                keywords: [['property', 'properties'], ['between', 'year']],
                response: "📊 **Query for Properties Between Years:**\n\n```sql\nSELECT * FROM dbo.Application \nINNER JOIN dbo.pa_PropertyApplication ON dbo.Application.ApplicationNo=dbo.pa_PropertyApplication.ApplicationNo\nINNER JOIN dbo.pr_PropertyRegistration ON dbo.pa_PropertyApplication.PropertyApplicationNo= dbo.pr_PropertyRegistration.PropertyApplicationNo\nWHERE (YEAR(ApplicationDate) BETWEEN ('2023') AND ('2024')) AND (ApplicationStatusId='DE' OR ApplicationStatusId='RP' OR ApplicationStatusId='MA') \nAND pa_PropertyApplication.MutationTypeCode='2307';\n```"
            },
            {
                id: 'mutation_count',
                keywords: [['mutation'], ['count', 'number']],
                response: "🔄 **Query for Mutation Count:**\n\n```sql\nSELECT * FROM dbo.Application \nINNER JOIN dbo.pa_PropertyApplication ON dbo.Application.ApplicationNo=dbo.pa_PropertyApplication.ApplicationNo\nINNER JOIN dbo.pr_PropertyRegistration ON dbo.pa_PropertyApplication.PropertyApplicationNo= dbo.pr_PropertyRegistration.PropertyApplicationNo\nWHERE (YEAR(ApplicationDate) BETWEEN ('2023') AND ('2024')) AND (ApplicationStatusId != 'AX') AND (MutationTypeCode='0100' OR MutationTypeCode='0800' OR MutationTypeCode='2203' OR MutationTypeCode='2307');\n```"
            },
            {
                id: 'registration_count',
                keywords: [['registration'], ['count', 'number']],
                response: "📝 **Query for Registration Count:**\n\n```sql\nSELECT * FROM dbo.Application \nINNER JOIN dbo.pa_PropertyApplication ON dbo.Application.ApplicationNo=dbo.pa_PropertyApplication.ApplicationNo\nWHERE (YEAR(ApplicationDate) BETWEEN ('2023') AND ('2024')) AND (ApplicationStatusId='CA' OR ApplicationStatusId='RP') AND \n(MutationTypeCode='1038' OR MutationTypeCode='1039' OR MutationTypeCode='2104' OR MutationTypeCode='2108' OR MutationTypeCode='2112' OR MutationTypeCode='2103');\n```"
            },
            {
                id: 'single_khasra_khatiyan',
                keywords: [['single'], ['khasra', 'khatiyan']],
                exclude: ['joint', 'count'],
                response: "🔗 **Query for Khatiyan with Exactly One Khasra:**\n\n```sql\nSELECT COUNT(DISTINCT k.khatiyan_no) AS single_khasra_khatiyan_count\nFROM lr_khatiyan k\nJOIN (\n    SELECT khatiyan_no, COUNT(DISTINCT khasra_no) AS khasra_count\n    FROM lr_khasra\n    GROUP BY khatiyan_no\n    HAVING COUNT(DISTINCT khasra_no) = 1\n) kh ON k.khatiyan_no = kh.khatiyan_no;\n```"
            },
            {
                id: 'genderwise_plots',
                keywords: [['gender'], ['plot']],
                response: "👥 **Query for Gender-wise Plots:**\n\n```sql\nSELECT \n    CASE \n        WHEN d.LocationCode LIKE '1%' THEN '1%' WHEN d.LocationCode LIKE '2%' THEN '2%'\n        WHEN d.LocationCode LIKE '3%' THEN '3%' WHEN d.LocationCode LIKE '4%' THEN '4%'\n        WHEN d.LocationCode LIKE '5%' THEN '5%' WHEN d.LocationCode LIKE '6%' THEN '6%'\n        ELSE 'Other'\n    END AS location_start,\n    a.gender,\n    COUNT(DISTINCT a.KhatiyanNo) AS count\nFROM lr_Khatiyan a \nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d ON a.LocationCode = d.LocationCode\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N') \nGROUP BY CASE \n        WHEN d.LocationCode LIKE '1%' THEN '1%' WHEN d.LocationCode LIKE '2%' THEN '2%'\n        WHEN d.LocationCode LIKE '3%' THEN '3%' WHEN d.LocationCode LIKE '4%' THEN '4%'\n        WHEN d.LocationCode LIKE '5%' THEN '5%' WHEN d.LocationCode LIKE '6%' THEN '6%'\n        ELSE 'Other' END, a.gender\nORDER BY location_start, a.gender;\n```"
            },
            {
                id: 'total_area',
                keywords: [['total', 'sum'], ['area']],
                response: "📐 **Total Area Query (State/District-wise):**\n\n```sql\nSELECT d.LocationName, COUNT(DISTINCT b.KhasraNumber) AS TotalPlots, SUM(b.TotArea) AS TotalArea\nFROM lr_Khatiyan a\nINNER JOIN lr_Khasra b ON a.LocationCode = b.LocationCode AND a.KhatiyanNo = b.KhatiyanNo\nINNER JOIN c_lr_Location d ON a.LocationCode = d.LocationCode\nWHERE (b.Mflag IS NULL OR b.Mflag = 'N')\nGROUP BY d.LocationName\nORDER BY d.LocationName;\n```\n\n**Specific village:** `SELECT SUM(kh.TotArea) FROM dbo.lr_Khasra kh INNER JOIN dbo.lr_Khatiyan kt ON kh.KhatiyanNo = kt.KhatiyanNo AND kh.LocationCode = kt.LocationCode WHERE kt.LocationCode LIKE '510101';` — use `LIKE '5101%'` for a block, `LIKE '51%'` for a district."
            },
            {
                id: 'gatishakti',
                keywords: [['gatishakti', 'janparichay', 'janparichey']],
                response: "📧 **Gatishakti/Janparichay Login:**\n\n• Mail: mail.gov.in\n• Email Account: yash.gurung02@sikkim.gov.in\n• Email & Janparichay Password: Dilrmp@2915"
            },
            {
                id: 'excel_ownership',
                keywords: [['excel', 'formula'], ['ownership', 'single', 'joint']],
                exclude: ['count', 'number'],
                response: "📝 **Excel Formula for Single/Joint:**\n\n```excel\n=IF(OR(\n   ISNUMBER(SEARCH(\"र\",A2)), ISNUMBER(SEARCH(\"अनि\",A2)), ISNUMBER(SEARCH(\"तथ़\",A2)),\n   ISNUMBER(SEARCH(\"/\",A2)), ISNUMBER(SEARCH(\"संग\",A2)), ISNUMBER(SEARCH(\"एेवं\",A2)),\n   ISNUMBER(SEARCH(\",\",A2))\n),\"Joint\",\"Single\")\n```"
            },
            {
                id: 'excel_owners',
                keywords: [['excel', 'formula'], ['number of owners', 'owners count']],
                response: "📊 **Excel Formula for Number of Owners:**\n\n```excel\n=LEN(A2)-LEN(SUBSTITUTE(A2,\",\",\"\"))+1\n```\n\n*Counts commas + 1*"
            },
            {
                id: 'python_feature_count',
                keywords: [['python'], ['feature', 'count', 'shapefile']],
                response: "🐍 **Python Script to Count Features in QGIS:**\n\n```python\nprint(sum(l.featureCount() for l in QgsProject.instance().mapLayers().values() if l.type() == QgsMapLayer.VectorLayer))\n```"
            },
            {
                id: 'csv_automater',
                keywords: [['csv'], ['automater', 'automator', 'export']],
                response: "🐍 **Python Code for CSV Automater (QGIS):**\n\n```python\nimport os\nfrom qgis.core import QgsVectorFileWriter, QgsProject, QgsMapLayer\n\noutput_folder = r\"E:\\CSVonly\"\nos.makedirs(output_folder, exist_ok=True)\n\nfor layer in [l for l in QgsProject.instance().mapLayers().values() if l.type() == QgsMapLayer.VectorLayer]:\n    name = layer.name()\n    for char in '<>:\"/\\\\|?*': name = name.replace(char, '_')\n    out = os.path.join(output_folder, f\"{name}.csv\")\n    opts = QgsVectorFileWriter.SaveVectorOptions()\n    opts.driverName = \"CSV\"; opts.fileEncoding = \"UTF-8\"\n    opts.actionOnExistingFile = QgsVectorFileWriter.CreateOrOverwriteFile\n    opts.layerOptions = [\"CREATE_CSVT=NO\",\"GEOMETRY=AS_WKT\",\"SEPARATOR=COMMA\",\"WRITE_BOM=NO\"]\n    err = QgsVectorFileWriter.writeAsVectorFormatV3(layer, out, QgsProject.instance().transformContext(), opts)\n    print(f\"✓ {layer.name()}\" if err[0] == QgsVectorFileWriter.NoError else f\"✗ {layer.name()}: {err[1]}\")\n\nprint(f\"Done! Exported to {output_folder}\")\n```"
            },
            {
                id: 'mainserver_csv',
                keywords: [['mainserver', 'main server'], ['csv', 'bcp', 'shell']],
                response: "📁 **Shell Script for Mainserver CSV Export:**\n\n```batch\necho state_code,...,flp_owner_no > D:\\farmerid_header.csv && bcp \"SELECT state_code,...,flp_owner_no FROM ILRMS_MAIN.dbo.Farmerid\" queryout \"D:\\farmerid_data.csv\" ILRMS-DB -T -c -t, -C 65001 && copy /b D:\\farmerid_header.csv + D:\\farmerid_data.csv D:\\farmerid.csv && del D:\\farmerid_header.csv D:\\farmerid_data.csv && echo Done!\n```"
            },
            {
                id: 'bhunaksha_csv',
                keywords: [['bhunaksha'], ['csv']],
                response: "📁 **PowerShell Script for Bhunaksha Server CSV Export:**\n\n```powershell\n$c=New-Object System.Data.SqlClient.SqlConnection('Server=SRC434036F71;Database=ILRMS;Integrated Security=True;TrustServerCertificate=True;');$c.Open();$cmd=$c.CreateCommand();$cmd.CommandText='SELECT * FROM Shakti';$r=$cmd.ExecuteReader();$dt=New-Object System.Data.DataTable;$dt.Load($r);$c.Close();$dt | Export-Csv 'E:\\shakti.csv' -NoTypeInformation -Encoding UTF8;Write-Host 'Done! CSV exported to E:\\shakti.csv (Devanagari preserved!)'\n```"
            }
        ];

        // ===== NLP INTEGRATION =====
        // Build TF-IDF index once — used by matchComplexMemory
        this.nlpIndex = null;
        if (window.XtronNLP) {
            try {
                this.nlpIndex = window.XtronNLP.buildIndex(this.complexMemory);
                console.log('[NLP] Index built for', this.complexMemory.length, 'memory entries');
            } catch (err) {
                console.warn('[NLP] Failed to build index, falling back to legacy matcher:', err);
                this.nlpIndex = null;
            }
        } else {
            console.warn('[NLP] window.XtronNLP not found — make sure nlp.js loads BEFORE script.js');
        }

        this.init();
    }

    // ---------- TEXT NORMALIZATION ----------
    normalizeText(text) {
        return text
            .toLowerCase()
            .replace(/[^a-z0-9%/\s]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    // ---------- COMPLEX MEMORY MATCHER (NLP-powered) ----------
    matchComplexMemory(userMessage) {
        // ===== NLP INTEGRATION =====
        if (window.XtronNLP && this.nlpIndex) {
            const matches = window.XtronNLP.matchAll(
                userMessage,
                this.complexMemory,
                this.nlpIndex,
                0.45   // ← threshold: lower = more permissive, higher = stricter
            );

            if (matches.length === 0) return null;

            // Confidence logging — open DevTools console to see why something matched
            matches.forEach(m =>
                console.log(
                    `[NLP] ${m.entry.id} → score ${m.score} ` +
                    `(kw ${m.groupHits}/${m.requiredGroups}, cos ${m.cosine})`
                )
            );

            return matches
                .map(m => m.entry.response)
                .join('\n\n──────────────────────────────────────────────\n\n');
        }

        // Fallback if nlp.js didn't load
        return this._legacyMatchComplexMemory(userMessage);
    }

    // ---------- LEGACY KEYWORD MATCHER (fallback only) ----------
    _legacyMatchComplexMemory(userMessage) {
        const CONNECTORS = /\s+(?:and|also|with|plus|then)\s+|[,;]/i;
        const segments = userMessage
            .split(CONNECTORS)
            .map(s => s.trim())
            .filter(s => s.length > 2);

        const matched = new Map();

        for (const segment of segments) {
            const norm = this.normalizeText(segment);

            for (const mem of this.complexMemory) {
                if (matched.has(mem.id)) continue;
                if (mem.exclude && mem.exclude.some(w => norm.includes(w))) continue;

                const groupsHit = mem.keywords.filter(group =>
                    group.some(kw => norm.includes(kw))
                ).length;

                if (groupsHit === mem.keywords.length) {
                    matched.set(mem.id, mem);
                }
            }
        }

        for (const mem of matched.values()) {
            if (mem.blocks) mem.blocks.forEach(id => matched.delete(id));
        }

        if (matched.size === 0) return null;
        return [...matched.values()]
            .map(m => m.response)
            .join('\n\n──────────────────────────────────────────────\n\n');
    }

    // ---------- SIMPLE MEMORY (aliases → single response) ----------
    getSimpleMemoryResponse(userMessage) {
        const normalize = (text) =>
            text
                .toLowerCase()
                .replace(/wi-fi/g, 'wifi')
                .replace(/[^a-z0-9@._/-]+/g, ' ')
                .trim();

        const message = normalize(userMessage);
        const messageWords = new Set(message.split(' ').filter(Boolean));

        const simpleMemory = [
            {
                aliases: ['gangtok', 'gangtok login', 'gangtok bhunaksha'],
                response: "🔐 Gangtok Bhunaksha Login:\n• Username: rs_gtk\n• Password: rs@gtk"
            },
            {
                aliases: ['gyalshing', 'gyalshing login', 'gyalshing bhunaksha'],
                response: "🔐 Gyalshing Bhunaksha Login:\n• Username: rs_gey\n• Password: rs@gey"
            },
            {
                aliases: ['namchi', 'namchi login', 'namchi bhunaksha'],
                response: "🔐 Namchi Bhunaksha Login:\n• Username: rs_namchi\n• Password: rs@namchi"
            },
            {
                aliases: ['mangan', 'mangan login', 'mangan bhunaksha'],
                response: "🔐 Mangan Bhunaksha Login:\n• Username: rs_mangan\n• Password: rs@mangan"
            },
            {
                aliases: ['pakyong', 'pakyong login', 'pakyong bhunaksha'],
                response: "🔐 Pakyong Bhunaksha Login:\n• Username: rs_paky\n• Password: rs@paky"
            },
            {
                aliases: ['soreng', 'soreng login', 'soreng bhunaksha'],
                response: "🔐 Soreng Bhunaksha Login:\n• Username: rs_soreng\n• Password: rs@soreng"
            },
            {
                aliases: ['naksha', 'naksa', 'naksha portal', 'naksa portal'],
                response: "🔐 **Naksa Portal Login:**\n\n• Username: `spmu-naksha-sikkim@behiconsultants.com`\n• Password: `Naksha@321`"
            },
            {
                aliases: ['sdc', 'ssdc', 'sdc server', 'server details'],
                response: "🔐 **SDC Server Details**\n\n──────────────────────────────────────────────\n**📌 Website Server**\n──────────────────────────────────────────────\n• Node Internal IP: `10.182.95.136`\n• Node External IP: `164.100.126.44`\n• Server Name: `WEB-9/SSDC`\n\n──────────────────────────────────────────────\n**📌 API Server**\n──────────────────────────────────────────────\n• Server IP: `10.182.98.47`\n• Public IP: `164.100.126.46`\n\n──────────────────────────────────────────────\n**📌 VPN Details**\n──────────────────────────────────────────────\n• VPN Password: `B1kr@mR@1`\n• Remote ID: `./administrator`\n• Remote Password: `Netspeq@2025`\n\n──────────────────────────────────────────────\n**📌 Database**\n──────────────────────────────────────────────\n• ID: `sa`\n• Password: `admin@123`"
            },
            {
                aliases: ['ilrms password', 'ilrms credential', 'ilrms login'],
                response: "🔐 Username: dilrmp-admin \n Password: Pass@123$"
            },
            {
                aliases: ['black pc', 'black computer', 'black system'],
                response: "🔐 Black PC Password: **1982**"
            },
            {
                aliases: ['white pc', 'white computer', 'white system'],
                response: "🔐 White PC Password: **181993**"
            },
            {
                aliases: ['head office pc', 'head office cpu', 'projector pc', 'projector cpu'],
                response: "🔐 Head Office/Projector PC Password: **281376**"
            },
            {
                aliases: ['head office wifi', 'headoffice wifi', 'meeting wifi'],
                response: "🔐 Head Office WiFi:\n• SSID: MEETING@2025\n• Password: LRDMD2025"
            },
            {
                aliases: ['facebook', 'dilrmp facebook', 'facebook login'],
                response: "🔐 **DILRMP Facebook Login:**\n\n• Username: dilrmpsikkim@gmail.com\n• Password: Dilrmp@123"
            },
            {
                aliases: ['office laptop', 'laptop password'],
                response: "🔐 Office Laptop Password: **chung@tshering**"
            },
            {
                aliases: ['dilrmp account', 'dilrmp password'],
                response: "🔐 DILRMP Account Password: **revenueland@123**"
            },
            {
                aliases: ['programmers wifi', 'programmer wifi', 'programmers'],
                response: "🔐 Programmers WiFi Password: **ilrms@2026**"
            },
            {
                aliases: ['suntaley', 'suntaley wifi'],
                response: "🔐 Suntaley WiFi Password: **11223344**"
            },
            {
                aliases: ['dd mam', 'dd pc', 'dd computer'],
                response: "🔐 DD Mam PC Password: **2022**"
            },
            {
                aliases: ['hathway', 'dilrmp hathway', 'dilrmp_hathway'],
                response: "🔐 DILRMP Hathway WiFi Password: **$0725Dilrmp**"
            },
            {
                aliases: ['govt id', 'government id', 'govt email', 'government email'],
                response: "🔐 **Government ID Login Credentials:**\n\n• Email: office.dilrmp@sikkim.gov.in\n• Password: 5riju@Xcom"
            }
        ];

        const bestMatch = simpleMemory
            .map(item => {
                const score = Math.max(
                    ...item.aliases.map(alias => {
                        const aliasWords = normalize(alias).split(' ').filter(Boolean);
                        const matchedWords = aliasWords.filter(word => messageWords.has(word)).length;

                        return matchedWords === aliasWords.length
                            ? matchedWords
                            : 0;
                    })
                );

                return { item, score };
            })
            .filter(result => result.score > 0)
            .sort((a, b) => b.score - a.score)[0];

        return bestMatch ? bestMatch.item.response : null;
    }

    // ---------- BOT RESPONSE (pipeline: simple → complex → default) ----------
    getBotResponse(userMessage) {
        // 1. Simple memory (logins, passwords)
        const simpleResponse = this.getSimpleMemoryResponse(userMessage);
        if (simpleResponse) return simpleResponse;

        // 2. Complex memory (NLP-powered intent matching)
        const complexResponse = this.matchComplexMemory(userMessage);
        if (complexResponse) return complexResponse;

        // 3. Default responses
        const message = userMessage.toLowerCase().trim();

        if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
            return "Hello there! 👋 I'm Xtron, your personal assistant. How can I help you today?";
        }

        if (message.includes('help') || message.includes('what can you do')) {
            return "🤖 **I can help you with:**\n\n• 🔐 Bhunaksha login credentials\n• 📊 Database queries for land records\n• 📝 Excel formulas\n• 🔑 Office passwords\n• 📧 Gatishakti/Janparichay info\n• 📋 SDC server details\n• 📈 Mutation & Registration counts\n• 📐 Total area calculations\n\n*Try using the 'Quick Prompts' dropdown for common questions!*";
        }

        if (message.includes('how are you')) {
            return "I'm functioning perfectly! Ready to assist you with whatever you need. 😊";
        }

        if (message.includes('time')) {
            return `🕐 The current time is: **${new Date().toLocaleTimeString()}**`;
        }

        if (message.includes('date')) {
            return `📅 Today's date is: **${new Date().toLocaleDateString()}**`;
        }

        if (message.includes('weather')) {
            return "☁️ I'd love to give you weather information, but I'm currently operating offline. You might want to check a weather service online!";
        }

        if (message.includes('features') || message.includes('capabilities')) {
            return "🚀 **Xtron Features:**\n\n• Quick access to database queries\n• Office credentials management\n• Excel formula generator\n• Property records information\n• Mutation & registration statistics\n• Total area calculations\n• And much more!";
        }

        if (message.includes('bye') || message.includes('goodbye')) {
            return "Goodbye! 👋 It was great chatting with you. Come back anytime!";
        }

        if (message.includes('thank')) {
            return "You're welcome! 😊 Is there anything else I can help you with?";
        }

        return "I'm not sure about that. 🤔 Try using the **Quick Prompts** dropdown or ask me about:\n\n• Database queries\n• Login credentials\n• Passwords\n• Excel formulas\n• Gatishakti/Janparichay\n• Mutation counts\n• Registration counts\n• Total area";
    }

    // ---------- INIT ----------
    init() {
        this.setupEventListeners();
        this.setupPromptsDropdown();
        this.showWelcomeMessage();
    }

    setupEventListeners() {
        this.sendBtn.addEventListener('click', () => this.sendMessage());

        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        this.quickBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const message = btn.getAttribute('data-message');
                this.messageInput.value = message;
                this.sendMessage();
            });
        });

        this.promptsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.promptsDropdown.classList.toggle('show');
        });

        document.addEventListener('click', () => {
            this.promptsDropdown.classList.remove('show');
        });

        document.getElementById('expand-btn').addEventListener('click', () => {
            document.body.requestFullscreen?.().catch(console.log);
        });

        document.getElementById('close-btn').addEventListener('click', () => {
            if (confirm('Are you sure you want to close the chat?')) {
                window.close();
            }
        });

        this.messageInput.focus();
    }

    setupPromptsDropdown() {
        let dropdownHTML = '';

        for (const [category, prompts] of Object.entries(this.promptsList)) {
            dropdownHTML += `
                <div class="dropdown-section">
                    <h4>${category}</h4>
                    ${Object.entries(prompts).map(([name, prompt]) => `
                        <button class="prompt-item" data-prompt="${prompt}">${name}</button>
                    `).join('')}
                </div>
            `;
        }

        this.promptsDropdown.innerHTML = dropdownHTML;

        this.promptsDropdown.querySelectorAll('.prompt-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                const prompt = e.target.getAttribute('data-prompt');
                this.messageInput.value = prompt;
                this.sendMessage();
                this.promptsDropdown.classList.remove('show');
            });
        });
    }

    sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message) return;

        this.addMessage(message, 'user');
        this.messageInput.value = '';

        this.showTypingIndicator();

        setTimeout(() => {
            this.removeTypingIndicator();
            const response = this.getBotResponse(message);
            this.addMessage(response, 'bot');
        }, 1000 + Math.random() * 1000);
    }

    addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;

        const time = this.getCurrentTime();

        if (sender === 'bot') {
            const isActualResponse = this.isActualResponse(text);
            const messageClass = isActualResponse ? 'actual-response' : '';

            const isCodeBlock = text.includes('SELECT') ||
                                text.includes('FROM') ||
                                text.includes('WHERE') ||
                                text.includes('INSERT') ||
                                text.includes('UPDATE') ||
                                text.includes('DELETE') ||
                                (text.includes('=') && text.includes('"'));

            if (isCodeBlock) {
                messageDiv.innerHTML = `
                    <div class="message-text ${messageClass}" style="font-family: monospace; white-space: pre-wrap; background: #000; padding: 12px; border-radius: 4px; border-left: 4px solid #39ff88;">${this.escapeHtml(text)}</div>
                    <div class="message-time">${time}</div>
                `;
            } else {
                messageDiv.innerHTML = `
                    <div class="message-text ${messageClass}">${this.escapeHtml(text)}</div>
                    <div class="message-time">${time}</div>
                `;
            }
        } else {
            messageDiv.innerHTML = `
                <div class="message-text">${this.escapeHtml(text)}</div>
                <div class="message-time">${time}</div>
            `;
        }

        this.messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }

    isActualResponse(text) {
        const defaultResponses = [
            "That's interesting! Tell me more about that.",
            "I understand. How can I assist you further?",
            "Thanks for sharing that with me!",
            "I'm here to help! What would you like to know?",
            "That's a great point! Is there anything specific you'd like to discuss?",
            "I appreciate your message. How can I be of service?",
            "Fascinating! What else is on your mind?",
            "Hello there! 👋 I'm Xtron, your personal assistant. How can I help you today?",
            "I can help you with various tasks! Try asking me about:",
            "I'm functioning perfectly! Ready to assist you with whatever you need. 😊",
            "I'd love to give you weather information, but I'm currently operating offline.",
            "Here's what I can do:",
            "Goodbye! 👋 It was great chatting with you. Come back anytime!",
            "You're welcome! 😊 Is there anything else I can help you with?"
        ];

        return !defaultResponses.some(defaultResponse =>
            text.includes(defaultResponse) || defaultResponse.includes(text)
        );
    }

    showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.id = 'typing-indicator';
        typingDiv.className = 'message bot-message';
        typingDiv.innerHTML = `
            <div class="message-text">
                <i class="fas fa-ellipsis-h"></i> Xtron is typing...
            </div>
        `;
        this.messagesContainer.appendChild(typingDiv);
        this.scrollToBottom();
    }

    removeTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    showWelcomeMessage() {
        setTimeout(() => {
            this.addMessage("Welcome to Xtron! 👋 I'm your personal assistant for land records and office tasks. How can I help you today?", 'bot');
        }, 500);
    }

    getCurrentTime() {
        return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    scrollToBottom() {
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the chat when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new XtronChat();
});
