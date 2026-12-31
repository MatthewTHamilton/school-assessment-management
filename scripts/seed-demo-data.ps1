# Seeds fictional learners, classes, enrolments, and optional demo accounts.
# Requires API at http://localhost:5133 (Development).
$ErrorActionPreference = 'Stop'
$base = 'http://localhost:5133/api/v1'

function Invoke-SamsApi {
    param([string]$Method = 'Get', [string]$Path, $Body = $null, [hashtable]$Headers)
    $params = @{ Method = $Method; Uri = "$base$Path"; Headers = $Headers }
    if ($Body) {
        $params.ContentType = 'application/json'
        $params.Body = ($Body | ConvertTo-Json -Depth 5 -Compress)
    }
    Invoke-RestMethod @params
}

$login = Invoke-SamsApi -Method Post -Path '/auth/login' -Body @{
    email    = 'admin@sams.local'
    password = 'Admin123!'
}
$h = @{ Authorization = "Bearer $($login.accessToken)" }

$classList = @(Invoke-SamsApi -Path '/school-classes?pageSize=50' -Headers $h).items
if (@($classList).Count -ge 3) {
    Write-Host 'Demo data already present. See docs/demo-data.md'
    exit 0
}

function Get-RefId {
    param([object]$Items, [scriptblock]$Predicate)
    @($Items | Where-Object $Predicate | Select-Object -First 1).id
}

$years = @(Invoke-SamsApi -Path '/academic-years' -Headers $h)
$grades = @(Invoke-SamsApi -Path '/grades' -Headers $h)
$subjects = @(Invoke-SamsApi -Path '/subjects' -Headers $h)
$year2026 = Get-RefId $years { $_.year -eq 2026 }
$year2027 = Get-RefId $years { $_.year -eq 2027 }
$g10 = Get-RefId $grades { $_.level -eq 10 }
$g11 = Get-RefId $grades { $_.level -eq 11 }
$it = Get-RefId $subjects { $_.code -eq 'IT' }
$cat = Get-RefId $subjects { $_.code -eq 'CAT' }

$existing = Invoke-SamsApi -Path '/learners?page=1&pageSize=50' -Headers $h
$existingNumbers = @($existing.items | ForEach-Object { $_.studentNumber })

$learnersSpec = @(
    @{ firstName = 'Nandi'; lastName = 'Mokoena'; studentNumber = 'STU-G10-001' }
    @{ firstName = 'Liam'; lastName = 'van der Berg'; studentNumber = 'STU-G10-002' }
    @{ firstName = 'Ayanda'; lastName = 'Zulu'; studentNumber = 'STU-G10-003' }
    @{ firstName = 'Chloe'; lastName = 'Pretorius'; studentNumber = 'STU-G10-004' }
    @{ firstName = 'Thabo'; lastName = 'Nkosi'; studentNumber = 'STU-G10-005' }
    @{ firstName = 'Emma'; lastName = 'Botha'; studentNumber = 'STU-G11-001' }
    @{ firstName = 'Jayden'; lastName = 'Pillay'; studentNumber = 'STU-G11-002' }
    @{ firstName = 'Zanele'; lastName = 'Dlamini'; studentNumber = 'STU-G11-003' }
    @{ firstName = 'Michael'; lastName = "O'Connor"; studentNumber = 'STU-G12-001' }
    @{ firstName = 'Lerato'; lastName = 'Khumalo'; studentNumber = 'STU-G12-002' }
)

$learnerIds = @()
foreach ($spec in $learnersSpec) {
    if ($existingNumbers -contains $spec.studentNumber) {
        $match = $existing.items | Where-Object { $_.studentNumber -eq $spec.studentNumber } | Select-Object -First 1
        $learnerIds += $match.id
        continue
    }
    $created = Invoke-SamsApi -Method Post -Path '/learners' -Body $spec -Headers $h
    $learnerIds += $created.id
}
# Re-fetch IDs by student number for enrolment (stable order)
$allLearners = Invoke-SamsApi -Path '/learners?page=1&pageSize=50' -Headers $h
$byNum = @{}
foreach ($l in $allLearners.items) {
    if ($l.studentNumber) { $byNum[$l.studentNumber] = $l.id }
}
$learnerIds = @(
    'STU-G10-001', 'STU-G10-002', 'STU-G10-003', 'STU-G10-004', 'STU-G10-005',
    'STU-G11-001', 'STU-G11-002', 'STU-G11-003', 'STU-G12-001', 'STU-G12-002'
) | ForEach-Object { $byNum[$_] }

$users = Invoke-SamsApi -Path '/users' -Headers $h
if ($users.Count -lt 2) {
    try {
        Invoke-SamsApi -Method Post -Path '/users' -Body @{
            email       = 'teacher@sams.local'
            password    = 'Teacher123!'
            displayName = 'Demo Teacher'
            role        = 'Teacher'
            learnerId   = $null
        } -Headers $h | Out-Null
    }
    catch { Write-Host 'Teacher account may already exist.' }
    $users = Invoke-SamsApi -Path '/users' -Headers $h
}
$teacherId = ($users | Where-Object { $_.role -eq 'Teacher' } | Select-Object -First 1).id
if (-not $teacherId) {
    throw 'No teacher account found. Create teacher@sams.local first.'
}

$class10ItA = (Invoke-SamsApi -Method Post -Path '/school-classes' -Body @{
        name           = 'Grade 10 IT A'
        academicYearId = $year2026
        gradeId        = $g10
        subjectId      = $it
        teacherId      = $teacherId
    } -Headers $h).id

$class11Cat = (Invoke-SamsApi -Method Post -Path '/school-classes' -Body @{
        name           = 'Grade 11 CAT B'
        academicYearId = $year2026
        gradeId        = $g11
        subjectId      = $cat
        teacherId      = $teacherId
    } -Headers $h).id

$class10ItB = (Invoke-SamsApi -Method Post -Path '/school-classes' -Body @{
        name           = 'Grade 10 IT B'
        academicYearId = $year2027
        gradeId        = $g10
        subjectId      = $it
        teacherId      = $teacherId
    } -Headers $h).id

$g10Learners = $learnerIds[0..4]
$g11Learners = $learnerIds[5..7]
foreach ($lid in $g10Learners) {
    Invoke-SamsApi -Method Post -Path "/school-classes/$class10ItA/enrolments" -Body @{ learnerId = $lid } -Headers $h | Out-Null
}
foreach ($lid in $g11Learners) {
    Invoke-SamsApi -Method Post -Path "/school-classes/$class11Cat/enrolments" -Body @{ learnerId = $lid } -Headers $h | Out-Null
}
Invoke-SamsApi -Method Post -Path "/school-classes/$class10ItB/enrolments" -Body @{ learnerId = $g10Learners[0] } -Headers $h | Out-Null
Invoke-SamsApi -Method Post -Path "/school-classes/$class10ItB/enrolments" -Body @{ learnerId = $g10Learners[1] } -Headers $h | Out-Null

$assessmentTypes = @(Invoke-SamsApi -Path '/assessment-types' -Headers $h)
$testType = Get-RefId $assessmentTypes { $_.name -eq 'Test' }

$assessments = @(Invoke-SamsApi -Path '/assessments?pageSize=50' -Headers $h).items
if (@($assessments).Count -eq 0) {
    $assessG10It = (Invoke-SamsApi -Method Post -Path '/assessments' -Body @{
            name             = 'Term 1 theory test'
            subjectId        = $it
            gradeId          = $g10
            assessmentTypeId = $testType
            maxMarks         = 50
            description      = 'Placeholder assessment record for mark capture demo.'
        } -Headers $h).id
    $assessG11Cat = (Invoke-SamsApi -Method Post -Path '/assessments' -Body @{
            name             = 'Practical checklist'
            subjectId        = $cat
            gradeId          = $g11
            assessmentTypeId = $testType
            maxMarks         = 40
        } -Headers $h).id
}
else {
    $assessG10It = ($assessments | Where-Object { $_.gradeDisplayName -match '10' -and $_.subjectName -match 'IT' } | Select-Object -First 1).id
    $assessG11Cat = ($assessments | Where-Object { $_.gradeDisplayName -match '11' -and $_.subjectName -match 'CAT' } | Select-Object -First 1).id
}

$assignDate = (Get-Date).ToString('yyyy-MM-dd')
if ($assessG10It) {
    try {
        Invoke-SamsApi -Method Post -Path '/assessment-assignments' -Body @{
            assessmentId    = $assessG10It
            schoolClassIds  = @($class10ItA, $class10ItB)
            assessmentDate  = $assignDate
            status          = 'Open'
        } -Headers $h | Out-Null
    }
    catch { Write-Host 'IT assignments may already exist.' }
}
if ($assessG11Cat) {
    try {
        Invoke-SamsApi -Method Post -Path '/assessment-assignments' -Body @{
            assessmentId    = $assessG11Cat
            schoolClassIds  = @($class11Cat)
            assessmentDate  = $assignDate
            status          = 'Open'
        } -Headers $h | Out-Null
    }
    catch { Write-Host 'CAT assignment may already exist.' }
}

if ($users.Count -lt 3) {
    try {
        Invoke-SamsApi -Method Post -Path '/users' -Body @{
            email       = 'nandi.student@sams.local'
            password    = 'Student123!'
            displayName = 'Nandi Mokoena'
            role        = 'Student'
            learnerId   = $learnerIds[0]
        } -Headers $h | Out-Null
    }
    catch { Write-Host 'Student account may already exist.' }
}

Write-Host 'Demo data ready.'
Write-Host "  Classes: Grade 10 IT A, Grade 11 CAT B, Grade 10 IT B"
Write-Host "  Learners: $($learnerIds.Count) fictional learners enrolled"
Write-Host '  Extra accounts: teacher@sams.local / Teacher123! , nandi.student@sams.local / Student123!'
Write-Host '  Admin: admin@sams.local / Admin123!'