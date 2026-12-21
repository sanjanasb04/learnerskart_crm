import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { LeadSource, Priority, LeadStatus, FollowUpType, FollowUpStatus } from "@prisma/client";
import * as XLSX from "xlsx";

function normalizeKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function getField(row: Record<string, any>, aliases: string[]): string {
  for (const key of Object.keys(row)) {
    const norm = normalizeKey(key);
    if (aliases.includes(norm)) {
      const val = row[key];
      if (val !== undefined && val !== null && String(val).trim() !== "") {
        return String(val).trim();
      }
    }
  }
  return "";
}

function normalizeLeadSource(raw: string): LeadSource {
  const clean = raw.toUpperCase().replace(/[\s-]+/g, "_");
  if ((Object.values(LeadSource) as string[]).includes(clean)) {
    return clean as LeadSource;
  }
  if (clean.includes("GOOGLE")) return LeadSource.GOOGLE_ADS;
  if (clean.includes("FACEBOOK") || clean.includes("FB")) return LeadSource.FACEBOOK_ADS;
  if (clean.includes("INSTA")) return LeadSource.INSTAGRAM;
  if (clean.includes("LINKEDIN")) return LeadSource.LINKEDIN;
  if (clean.includes("WHATSAPP")) return LeadSource.WHATSAPP;
  if (clean.includes("PHONE") || clean.includes("CALL")) return LeadSource.PHONE_CALL;
  if (clean.includes("REF")) return LeadSource.REFERRAL;
  if (clean.includes("ORGANIC")) return LeadSource.ORGANIC_SEARCH;
  return LeadSource.WEBSITE;
}

function normalizePriority(raw: string): Priority {
  const clean = raw.toUpperCase().trim();
  if ((Object.values(Priority) as string[]).includes(clean)) {
    return clean as Priority;
  }
  return Priority.MEDIUM;
}

function buildGoogleSheetCsvUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl.trim());
    if (!url.hostname.includes("docs.google.com")) return null;
    const match = url.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (!match) return null;
    const sheetId = match[1];
    const gidMatch = (url.search + url.hash).match(/gid=([0-9]+)/);
    const gid = gidMatch ? gidMatch[1] : null;
    return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gid ? `&gid=${gid}` : ""}`;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isAdminUser =
      user.role === "SUPER_ADMIN" ||
      user.role === "ADMIN" ||
      user.role === "SALES_MANAGER";
    const isMarketingUser = user.role === "MARKETING";

    if (!isAdminUser && !isMarketingUser) {
      return NextResponse.json(
        { error: "Access denied: Only Admin and Marketing roles can bulk import leads." },
        { status: 403 }
      );
    }

    let rows: Record<string, any>[] = [];
    let importSourceLabel = "CSV/Excel upload";
    let distributionMode = isAdminUser ? "ROUND_ROBIN" : "UNASSIGNED";
    let requestedRepId = "";

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const googleSheetUrl = formData.get("googleSheetUrl") as string | null;
      const formDistMode = formData.get("distributionMode") as string | null;
      const formRepId = formData.get("assignedSalesRepId") as string | null;

      if (!isAdminUser && (formRepId || (formDistMode && formDistMode !== "UNASSIGNED"))) {
        return NextResponse.json(
          { error: "Access denied: Only Administrators can distribute leads to sales representatives." },
          { status: 403 }
        );
      }
      if (isAdminUser) {
        if (formDistMode) distributionMode = formDistMode;
        if (formRepId) requestedRepId = formRepId;
      }

      if (file) {
        const fileName = file.name.toLowerCase();
        const allowedExt = [".csv", ".xlsx", ".xls", ".ods"];
        if (!allowedExt.some((ext) => fileName.endsWith(ext))) {
          return NextResponse.json(
            { error: "Unsupported file type. Please upload an Excel (.xlsx, .xls), CSV (.csv), or ODS file." },
            { status: 400 }
          );
        }
        importSourceLabel = file.name;
        const buffer = Buffer.from(await file.arrayBuffer());
        const workbook = XLSX.read(buffer, { type: "buffer", raw: false });
        const firstSheet = workbook.SheetNames[0];
        if (!firstSheet) {
          return NextResponse.json({ error: "No worksheet found inside uploaded file." }, { status: 400 });
        }
        rows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], { defval: "" });
      } else if (googleSheetUrl) {
        const csvUrl = buildGoogleSheetCsvUrl(googleSheetUrl);
        if (!csvUrl) {
          return NextResponse.json(
            { error: "Invalid Google Sheets link. Paste a valid https://docs.google.com/spreadsheets/d/... URL." },
            { status: 400 }
          );
        }
        importSourceLabel = "Google Sheets";
        const gsRes = await fetch(csvUrl, { redirect: "follow" });
        const csvText = await gsRes.text();
        if (!gsRes.ok || csvText.trim().startsWith("<!DOCTYPE") || csvText.includes("<html")) {
          return NextResponse.json(
            {
              error:
                "Could not access this Google Sheet. Please set sharing to 'Anyone with the link (Viewer)' or download it as .xlsx / .csv and upload it.",
            },
            { status: 400 }
          );
        }
        const workbook = XLSX.read(csvText, { type: "string", raw: false });
        const firstSheet = workbook.SheetNames[0];
        rows = firstSheet ? XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], { defval: "" }) : [];
      }
    } else {
      const body = await req.json();

      if (!isAdminUser && (body.assignedSalesRepId || (body.distributionMode && body.distributionMode !== "UNASSIGNED"))) {
        return NextResponse.json(
          { error: "Access denied: Only Administrators can distribute leads to sales representatives." },
          { status: 403 }
        );
      }
      if (isAdminUser) {
        if (body.distributionMode) distributionMode = body.distributionMode;
        if (body.assignedSalesRepId) requestedRepId = body.assignedSalesRepId;
      }

      if (body.googleSheetUrl) {
        const csvUrl = buildGoogleSheetCsvUrl(body.googleSheetUrl);
        if (!csvUrl) {
          return NextResponse.json(
            { error: "Invalid Google Sheets link. Paste a valid https://docs.google.com/spreadsheets/d/... URL." },
            { status: 400 }
          );
        }
        importSourceLabel = "Google Sheets";
        const gsRes = await fetch(csvUrl, { redirect: "follow" });
        const csvText = await gsRes.text();
        if (!gsRes.ok || csvText.trim().startsWith("<!DOCTYPE") || csvText.includes("<html")) {
          return NextResponse.json(
            {
              error:
                "Could not access this Google Sheet. Please set sharing to 'Anyone with the link (Viewer)' or download it as .xlsx / .csv and upload it.",
            },
            { status: 400 }
          );
        }
        const workbook = XLSX.read(csvText, { type: "string", raw: false });
        const firstSheet = workbook.SheetNames[0];
        rows = firstSheet ? XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], { defval: "" }) : [];
      } else if (Array.isArray(body.rows)) {
        rows = body.rows;
      }
    }

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json(
        { error: "No records found in the uploaded file or sheet." },
        { status: 400 }
      );
    }

    const results = {
      imported: 0,
      skippedDuplicates: 0,
      errors: [] as string[],
    };

    // Load courses and active sales reps once for efficient matching & round-robin assignment
    const allCourses = await prisma.course.findMany({ where: { isActive: true } });
    const salesReps = await prisma.user.findMany({
      where: { role: "SALES_REPRESENTATIVE", isActive: true },
      include: { _count: { select: { assignedLeads: true } } },
      orderBy: { assignedLeads: { _count: "asc" } },
    });

    let repCursor = 0;
    const year = new Date().getFullYear();
    const prefix = `LK-LD-${year}-`;
    const latestLead = await prisma.lead.findFirst({
      where: { leadCode: { startsWith: prefix } },
      orderBy: { leadCode: "desc" },
      select: { leadCode: true },
    });
    let nextSeq = latestLead ? parseInt(latestLead.leadCode.slice(prefix.length), 10) || 0 : 0;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      try {
        const rawEmail = getField(row, ["email", "emailaddress", "mail", "corporateemail"]).toLowerCase();
        const rawName = getField(row, ["fullname", "name", "studentname", "learnername", "candidate", "candidatename", "leadname"]);
        const phoneNumber =
          getField(row, ["phonenumber", "phone", "mobile", "mobilenumber", "contact", "contactnumber", "whatsapp", "whatsappnumber"]) ||
          "Not provided";
        const rowLinkedin = getField(row, ["linkedin", "linkedinurl", "linkedinprofile", "profileurl"]);

        if (!rawName && !rawEmail && phoneNumber === "Not provided" && !rowLinkedin) {
          continue;
        }

        const email = rawEmail || "Not provided";
        const fullName =
          rawName ||
          (rawEmail
            ? rawEmail.split("@")[0]
            : phoneNumber !== "Not provided"
            ? phoneNumber
            : "Unnamed Lead");

        // Duplicate Check strictly by email when email is present
        if (email !== "Not provided") {
          const existing = await prisma.lead.findFirst({
            where: { email },
          });

          if (existing) {
            results.skippedDuplicates++;
            continue;
          }
        }

        const courseText = getField(row, ["course", "coursename", "interestedcourse", "program", "certification"]);
        let interestedCourseId: string | null = null;
        if (courseText) {
          const lower = courseText.toLowerCase();
          const matched = allCourses.find(
            (c) =>
              c.name.toLowerCase().includes(lower) ||
              lower.includes(c.courseCode.toLowerCase().replace("lk-crs-", "")) ||
              c.courseCode.toLowerCase().includes(lower)
          );
          if (matched) interestedCourseId = matched.id;
        }

        let assigneeId: string | null = null;
        if (isAdminUser) {
          if (distributionMode === "UNASSIGNED") {
            assigneeId = null;
          } else if (distributionMode === "SPECIFIC_REP" && requestedRepId) {
            const validRep = salesReps.find((r) => r.id === requestedRepId);
            assigneeId = validRep ? validRep.id : null;
          } else if (salesReps.length > 0) {
            assigneeId = salesReps[repCursor % salesReps.length].id;
            repCursor++;
          }
        }

        nextSeq++;
        const leadCode = `${prefix}${String(nextSeq).padStart(4, "0")}`;
        const followUpDue = new Date();
        followUpDue.setHours(followUpDue.getHours() + 2);

        const city = getField(row, ["city", "location"]) || null;
        const state = getField(row, ["state"]) || "Karnataka";
        const country = getField(row, ["country"]) || "India";
        const designation = getField(row, ["designation", "jobtitle", "role", "title", "position"]) || null;
        const linkedinUrl = getField(row, ["linkedin", "linkedinurl", "linkedinprofile", "profileurl"]) || null;
        const notes = getField(row, ["notes", "note", "remarks", "comment", "comments", "message"]) || `Imported from ${importSourceLabel}`;
        const sourceRaw = getField(row, ["leadsource", "source", "channel"]);
        const priorityRaw = getField(row, ["priority"]);

        const createdLead = await prisma.lead.create({
          data: {
            leadCode,
            fullName,
            email,
            phoneNumber,
            whatsappNumber: phoneNumber !== "Not provided" ? phoneNumber : null,
            city,
            state,
            country,
            designation,
            linkedinUrl,
            interestedCourseId,
            leadSource: normalizeLeadSource(sourceRaw),
            priority: normalizePriority(priorityRaw),
            leadStatus: LeadStatus.NEW,
            notes,
            nextFollowUpDate: followUpDue,
            assignedSalesRepId: assigneeId,
            createdById: user.id,
            consentObtained: true,
            activities: {
              create: {
                actorId: user.id,
                activityType: "LEAD_CREATED",
                description: `Bulk imported (${importSourceLabel}) by ${user.name}`,
              },
            },
          },
        });

        if (assigneeId) {
          await prisma.followUp.create({
            data: {
              leadId: createdLead.id,
              assignedToId: assigneeId,
              scheduledDate: followUpDue,
              type: FollowUpType.CALL,
              status: FollowUpStatus.PENDING,
              title: `Initial call with ${fullName}`,
              completionNotes: `Bulk imported from ${importSourceLabel}`,
            },
          });
        }

        results.imported++;
      } catch (err: any) {
        results.errors.push(`Row ${i + 2}: ${err.message}`);
      }
    }

    return NextResponse.json({ success: true, ...results });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Bulk import failed: " + error.message },
      { status: 500 }
    );
  }
}
