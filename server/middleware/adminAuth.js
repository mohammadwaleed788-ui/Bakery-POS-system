import { clerkClient, getAuth } from '@clerk/express';

// Cache verified Clerk user emails briefly so every admin API call does not
// make a slow external HTTPS round-trip to Clerk's API.
const USER_CACHE_TTL_MS = 10 * 60 * 1000;
const userCache = new Map();

async function getClerkUserDetails(userId) {
  const cached = userCache.get(userId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const user = await clerkClient.users.getUser(userId);
  const userEmails = (user.emailAddresses || []).map((e) =>
    e.emailAddress.trim().toLowerCase()
  );
  const primaryEmail =
    user.emailAddresses?.find((e) => e.id === user.primaryEmailAddressId)
      ?.emailAddress ||
    userEmails[0] ||
    '';

  const data = {
    userEmails,
    email: primaryEmail,
    name: [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Admin',
  };

  userCache.set(userId, {
    data,
    expiresAt: Date.now() + USER_CACHE_TTL_MS,
  });

  return data;
}

/**
 * Protects admin endpoints using Clerk session verification and optional
 * ADMIN_EMAIL allowlist check so only the designated bakery admin can access.
 */
export async function requireAdmin(req, res, next) {
  const auth = getAuth(req);
  if (!auth || !auth.userId) {
    return res.status(401).json({ message: 'Invalid or expired admin session.' });
  }

  try {
    const userDetails = await getClerkUserDetails(auth.userId);
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();

    if (adminEmail && !userDetails.userEmails.includes(adminEmail)) {
      return res.status(403).json({
        message: 'Access denied. This account is not authorized as administrator.',
      });
    }

    req.adminUser = {
      userId: auth.userId,
      email: userDetails.email,
      name: userDetails.name,
    };

    return next();
  } catch (error) {
    console.error('Clerk user lookup failed:', error.message);
    return res.status(503).json({
      message: 'Could not reach Clerk to verify admin details. Please try again.',
    });
  }
}
