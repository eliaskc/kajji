# kajji installer for Windows
#
#   irm https://kajji.sh/install.ps1 | iex
#
# Set $env:VERSION for a specific version, and $env:KAJJI_NO_MODIFY_PATH to leave Path alone.

& {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

    # Also right for Windows on ARM, which runs x64 programs.
    if (-not [Environment]::Is64BitOperatingSystem) { throw 'kajji needs 64-bit Windows.' }

    $userHome = if ($env:HOME) { $env:HOME } else { $env:USERPROFILE }
    $installDir = [IO.Path]::GetFullPath((Join-Path $userHome '.kajji\bin'))
    $target = Join-Path $installDir 'kajji.exe'
    $releases = 'https://github.com/eliaskc/kajji/releases'
    $file = 'kajji-windows-x64.zip'
    $version = "$env:VERSION".TrimStart('v')
    $url = if ($version) { "$releases/download/v$version/$file" } else { "$releases/latest/download/$file" }
    if ($env:KAJJI_INSTALL_FROM) { $url = $env:KAJJI_INSTALL_FROM }

    $work = Join-Path ([IO.Path]::GetTempPath()) "kajji-install-$PID"
    New-Item -ItemType Directory -Force $work | Out-Null
    try {
        Write-Host 'Downloading kajji...'
        try {
            Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile "$work\$file"
        } catch {
            throw "Could not download $url. $($_.Exception.Message)"
        }
        Expand-Archive -Force "$work\$file" $work
        $installed = (& "$work\kajji.exe" --version | Select-Object -First 1)
        if (-not $installed) { throw 'The downloaded kajji does not run on this computer.' }

        New-Item -ItemType Directory -Force $installDir | Out-Null
        if (Test-Path $target) {
            # A running kajji can't be replaced, but it can be renamed.
            Get-ChildItem "$target.old*" | Remove-Item -Force -ErrorAction SilentlyContinue
            $aside = "$target.old"
            if (Test-Path $aside) { $aside = "$target.old$PID" }
            Move-Item -Force $target $aside
            Remove-Item -Force $aside -ErrorAction SilentlyContinue
        }
        Move-Item -Force "$work\kajji.exe" $target
    } finally {
        Remove-Item -Recurse -Force $work -ErrorAction SilentlyContinue
    }

    $onPath = ($env:Path -split ';') -contains $installDir
    if (-not $env:KAJJI_NO_MODIFY_PATH) {
        # Read unexpanded, so entries such as %USERPROFILE%\bin stay as they are.
        $key = [Microsoft.Win32.Registry]::CurrentUser.OpenSubKey('Environment', $true)
        $path = [string]$key.GetValue('Path', '', 'DoNotExpandEnvironmentNames')
        if (($path -split ';') -notcontains $installDir) {
            $kind = if ($key.GetValueNames() -contains 'Path') { $key.GetValueKind('Path') } else { 'ExpandString' }
            $key.SetValue('Path', (@($path.TrimEnd(';'), $installDir) | Where-Object { $_ }) -join ';', $kind)
            # Setting any variable this way tells running programs that the environment changed.
            [Environment]::SetEnvironmentVariable('KAJJI_INSTALL', $null, 'User')
        }
        $key.Close()
        if (-not $onPath) { $env:Path = "$env:Path;$installDir" }
    }

    Write-Host "Installed kajji $installed in $installDir"
    if (-not (Get-Command jj -ErrorAction SilentlyContinue)) {
        Write-Host 'kajji needs jj: winget install jj-vcs.jj'
    }
    Write-Host 'Run kajji in a jj or git repository.'
}
